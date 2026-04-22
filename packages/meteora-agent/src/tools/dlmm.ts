/**
 * DLMM Tools
 * Core Meteora DLMM operations: deploy, close, claim, position management
 */

import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  VersionedTransaction,
} from "@solana/web3.js";
import BN from "bn.js";
import bs58 from "bs58";
import { config, computeDeployAmount } from "../config/agent-config.js";
import { logger } from "../utils/logger.js";
import { getConnection, getWallet, normalizeMint } from "./wallet.js";
import type { DeployResult, CloseResult, ClaimResult, PoolInfo } from "../types.js";

// ─── Lazy SDK Loader ─────────────────────────────────────────────────────────
// Dynamic import to avoid CJS/ESM issues with @meteora-ag/dlmm

let _DLMM: any = null;
let _StrategyType: any = null;

async function getDLMM() {
  if (!_DLMM) {
    const mod = await import("@meteora-ag/dlmm");
    _DLMM = mod.default;
    _StrategyType = mod.StrategyType;
  }
  return { DLMM: _DLMM, StrategyType: _StrategyType };
}

// ─── Pool Cache ──────────────────────────────────────────────────────────────

const poolCache = new Map<string, any>();
const poolMetadataCache = new Map<string, any>();

async function getPool(poolAddress: string) {
  const key = poolAddress.toString();
  if (!poolCache.has(key)) {
    const { DLMM } = await getDLMM();
    const connection = getConnection();
    const pool = await DLMM.create(connection, new PublicKey(poolAddress));
    poolCache.set(key, pool);
  }
  return poolCache.get(key);
}

// Clear cache every 5 minutes
setInterval(() => poolCache.clear(), 5 * 60 * 1000);
setInterval(() => poolMetadataCache.clear(), 15 * 60 * 1000);

async function getPoolMetadata(poolAddress: string) {
  const key = String(poolAddress);
  if (poolMetadataCache.has(key)) {
    return poolMetadataCache.get(key);
  }

  try {
    const res = await fetch(`https://dlmm.datapi.meteora.ag/pools/${key}`);
    if (!res.ok) {
      throw new Error(`Pool metadata API ${res.status}`);
    }

    const data = await res.json();
    const tokenX = data?.token_x?.symbol || null;
    const tokenY = data?.token_y?.symbol || null;
    const pair = data?.name || (tokenX && tokenY ? `${tokenX}-${tokenY}` : null);

    const meta = {
      address: data?.address || key,
      name: pair,
      token_x_symbol: tokenX,
      token_y_symbol: tokenY,
    };

    poolMetadataCache.set(key, meta);
    return meta;
  } catch (error: any) {
    logger.warn(`Pool metadata lookup failed for ${key.slice(0, 8)}: ${error.message}`);
    const fallback = { address: key, name: null, token_x_symbol: null, token_y_symbol: null };
    poolMetadataCache.set(key, fallback);
    return fallback;
  }
}

// ─── Get Active Bin ──────────────────────────────────────────────────────────

export async function getActiveBin(poolAddress: string): Promise<number> {
  try {
    const normalizedAddress = normalizeMint(poolAddress);
    const pool = await getPool(normalizedAddress);
    const activeBin = await pool.getActiveBin();
    return activeBin.binId;
  } catch (error: any) {
    logger.error(`Failed to get active bin for ${poolAddress}:`, error.message);
    throw error;
  }
}

// ─── Get Pool Info ───────────────────────────────────────────────────────────

export async function getPoolInfo(poolAddress: string): Promise<PoolInfo> {
  try {
    const normalizedAddress = normalizeMint(poolAddress);
    const pool = await getPool(normalizedAddress);
    const metadata = await getPoolMetadata(normalizedAddress);
    const activeBin = await pool.getActiveBin();

    const poolState = pool.lbPair;

    return {
      address: normalizedAddress,
      tokenX: poolState.tokenXMint.toString(),
      tokenY: poolState.tokenYMint.toString(),
      tokenXSymbol: metadata.token_x_symbol || "Unknown",
      tokenYSymbol: metadata.token_y_symbol || "Unknown",
      activeBin: activeBin.binId,
      binStep: poolState.binStep,
      tvl: 0, // Would need additional API call
      volume24h: 0, // Would need additional API call
      fees24h: 0, // Would need additional API call
      price: activeBin.price,
    };
  } catch (error: any) {
    logger.error(`Failed to get pool info for ${poolAddress}:`, error.message);
    throw error;
  }
}

// ─── Get My Positions ────────────────────────────────────────────────────────

export async function getMyPositions(): Promise<any[]> {
  try {
    const { DLMM } = await getDLMM();
    const connection = getConnection();
    const wallet = getWallet();

    const positions = await DLMM.getPositionsByUserAndLbPair(
      connection,
      wallet.publicKey
    );

    return positions || [];
  } catch (error: any) {
    logger.error("Failed to get positions:", error.message);
    return [];
  }
}

// ─── Deploy Liquidity ────────────────────────────────────────────────────────

export interface DeployParams {
  poolAddress: string;
  amountSol?: number;
  strategy?: string;
  binsBelow?: number;
}

export async function deployLiquidity(params: DeployParams): Promise<DeployResult> {
  const {
    poolAddress,
    amountSol,
    strategy = config.strategy.strategy,
    binsBelow = config.strategy.binsBelow,
  } = params;

  // Dry run mode
  if (process.env.DRY_RUN === "true") {
    logger.info(`[DRY RUN] Would deploy ${amountSol} SOL to pool ${poolAddress}`);
    return {
      success: true,
      poolAddress,
      tokenSymbol: "DRY_RUN",
      amountDeployed: amountSol || 0,
      lowerBin: 0,
      upperBin: 0,
      activeBin: 0,
    };
  }

  try {
    const { DLMM, StrategyType } = await getDLMM();
    const connection = getConnection();
    const wallet = getWallet();

    // Get wallet balance and compute deploy amount
    const walletBalance = await connection.getBalance(wallet.publicKey);
    const walletSol = walletBalance / 1e9;
    const deployAmount = amountSol || computeDeployAmount(walletSol, config);

    logger.info(`Deploying ${deployAmount} SOL to pool ${poolAddress}`);

    // Get pool
    const normalizedAddress = normalizeMint(poolAddress);
    const pool = await getPool(normalizedAddress);
    const metadata = await getPoolMetadata(normalizedAddress);

    // Get active bin
    const activeBin = await pool.getActiveBin();
    const activeBinId = activeBin.binId;

    // Determine strategy
    let strategyType = StrategyType.Spot;
    if (strategy === "bid_ask") {
      strategyType = StrategyType.BidAsk;
    } else if (strategy === "curve") {
      strategyType = StrategyType.Curve;
    }

    // Calculate bin range
    const minBinId = activeBinId - binsBelow;
    const maxBinId = activeBinId + binsBelow;

    logger.debug(`Active bin: ${activeBinId}, Range: ${minBinId} to ${maxBinId}`);

    // Create position
    const createPositionTx = await pool.initializePositionAndAddLiquidityByStrategy({
      positionPubKey: Keypair.generate().publicKey,
      user: wallet.publicKey,
      totalXAmount: new BN(deployAmount * 1e9),
      totalYAmount: new BN(0),
      strategy: {
        maxBinId,
        minBinId,
        strategyType,
      },
    });

    // Sign and send transaction
    createPositionTx.sign([wallet]);
    const signature = await connection.sendRawTransaction(createPositionTx.serialize());
    await connection.confirmTransaction(signature, "confirmed");

    logger.success(`Position deployed: ${signature}`);

    return {
      success: true,
      positionKey: signature, // In real implementation, extract position pubkey
      txHash: signature,
      poolAddress: normalizedAddress,
      tokenSymbol: metadata.token_x_symbol || "Unknown",
      amountDeployed: deployAmount,
      lowerBin: minBinId,
      upperBin: maxBinId,
      activeBin: activeBinId,
    };
  } catch (error: any) {
    logger.error("Deploy failed:", error.message);
    return {
      success: false,
      poolAddress,
      tokenSymbol: "Unknown",
      amountDeployed: 0,
      lowerBin: 0,
      upperBin: 0,
      activeBin: 0,
      error: error.message,
    };
  }
}

// ─── Close Position ──────────────────────────────────────────────────────────

export async function closePosition(positionKey: string): Promise<CloseResult> {
  // Dry run mode
  if (process.env.DRY_RUN === "true") {
    logger.info(`[DRY RUN] Would close position ${positionKey}`);
    return {
      success: true,
      positionKey,
      amountRecovered: 0,
      feesCollected: 0,
      pnlUsd: 0,
      pnlPct: 0,
    };
  }

  try {
    const { DLMM } = await getDLMM();
    const connection = getConnection();
    const wallet = getWallet();

    logger.info(`Closing position ${positionKey}`);

    // Get position
    const positionPubkey = new PublicKey(positionKey);
    const position = await DLMM.getPosition(connection, positionPubkey);

    if (!position) {
      throw new Error("Position not found");
    }

    // Remove all liquidity
    const removeLiquidityTx = await position.removeLiquidity({
      user: wallet.publicKey,
      binIds: position.positionData.positionBinData.map((bin: any) => bin.binId),
      bps: new BN(10000), // 100%
      shouldClaimAndClose: true,
    });

    // Sign and send
    removeLiquidityTx.sign([wallet]);
    const signature = await connection.sendRawTransaction(removeLiquidityTx.serialize());
    await connection.confirmTransaction(signature, "confirmed");

    logger.success(`Position closed: ${signature}`);

    return {
      success: true,
      positionKey,
      txHash: signature,
      amountRecovered: 0, // Would need to calculate from position data
      feesCollected: 0, // Would need to calculate from position data
      pnlUsd: 0,
      pnlPct: 0,
    };
  } catch (error: any) {
    logger.error("Close position failed:", error.message);
    return {
      success: false,
      positionKey,
      amountRecovered: 0,
      feesCollected: 0,
      pnlUsd: 0,
      pnlPct: 0,
      error: error.message,
    };
  }
}

// ─── Claim Fees ──────────────────────────────────────────────────────────────

export async function claimFees(positionKey: string): Promise<ClaimResult> {
  // Dry run mode
  if (process.env.DRY_RUN === "true") {
    logger.info(`[DRY RUN] Would claim fees for position ${positionKey}`);
    return {
      success: true,
      positionKey,
      feesCollected: 0,
    };
  }

  try {
    const { DLMM } = await getDLMM();
    const connection = getConnection();
    const wallet = getWallet();

    logger.info(`Claiming fees for position ${positionKey}`);

    // Get position
    const positionPubkey = new PublicKey(positionKey);
    const position = await DLMM.getPosition(connection, positionPubkey);

    if (!position) {
      throw new Error("Position not found");
    }

    // Claim fees
    const claimTx = await position.claimFee({
      user: wallet.publicKey,
    });

    // Sign and send
    claimTx.sign([wallet]);
    const signature = await connection.sendRawTransaction(claimTx.serialize());
    await connection.confirmTransaction(signature, "confirmed");

    logger.success(`Fees claimed: ${signature}`);

    return {
      success: true,
      positionKey,
      txHash: signature,
      feesCollected: 0, // Would need to calculate from transaction
    };
  } catch (error: any) {
    logger.error("Claim fees failed:", error.message);
    return {
      success: false,
      positionKey,
      feesCollected: 0,
      error: error.message,
    };
  }
}

// ─── Get Position PnL ────────────────────────────────────────────────────────

export async function getPositionPnL(positionKey: string, poolAddress: string) {
  try {
    const owner = getWallet().publicKey.toString();
    const url = `https://dlmm-api.meteora.ag/pair/${poolAddress}/user/${owner}`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Meteora PnL API error: ${res.status}`);
    }

    const data = await res.json();
    const positions = data.user_positions || [];
    const position = positions.find((p: any) => p.position_key === positionKey);

    if (!position) {
      return null;
    }

    return {
      positionKey,
      poolAddress,
      currentValueUsd: position.current_value_usd || 0,
      totalDepositUsd: position.total_deposit_usd || 0,
      pnlUsd: position.pnl_usd || 0,
      pnlPct: position.pnl_pct || 0,
      feeEarnedUsd: position.fee_earned_usd || 0,
      feeYieldPct: position.fee_yield_pct || 0,
      impermanentLossUsd: position.impermanent_loss_usd || 0,
      impermanentLossPct: position.impermanent_loss_pct || 0,
      ageMinutes: position.age_minutes || 0,
      inRange: position.in_range || false,
      activeBin: position.active_bin || 0,
      lowerBin: position.lower_bin || 0,
      upperBin: position.upper_bin || 0,
    };
  } catch (error: any) {
    logger.error(`Failed to get PnL for position ${positionKey}:`, error.message);
    return null;
  }
}

// ─── Check if Position is Out of Range ──────────────────────────────────────

export async function isPositionOutOfRange(
  positionKey: string,
  poolAddress: string
): Promise<boolean> {
  try {
    const pnl = await getPositionPnL(positionKey, poolAddress);
    if (!pnl) return false;

    return !pnl.inRange;
  } catch (error: any) {
    logger.error(`Failed to check OOR status for ${positionKey}:`, error.message);
    return false;
  }
}

// ─── Export Utilities ────────────────────────────────────────────────────────

export { getPool, getPoolMetadata };
