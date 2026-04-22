/**
 * Wallet Tools
 * Wallet operations, balance checking, and token swaps via Jupiter
 */

import {
  Connection,
  PublicKey,
  LAMPORTS_PER_SOL,
  VersionedTransaction,
  Keypair,
} from "@solana/web3.js";
import bs58 from "bs58";
import { logger } from "../utils/logger.js";
import { config } from "../config/agent-config.js";
import type { ToolResponse } from "../types.js";

// ─── Connection & Wallet Singletons ──────────────────────────────────────────

let _connection: Connection | null = null;
let _wallet: Keypair | null = null;

/**
 * Get or create Solana connection
 */
export function getConnection(): Connection {
  if (!_connection) {
    const rpcUrl = process.env.RPC_URL;
    if (!rpcUrl) {
      throw new Error("RPC_URL not set in environment");
    }
    _connection = new Connection(rpcUrl, "confirmed");
  }
  return _connection;
}

/**
 * Get or create wallet keypair from private key
 */
export function getWallet(): Keypair {
  if (!_wallet) {
    const privateKey = process.env.WALLET_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error("WALLET_PRIVATE_KEY not set in environment");
    }
    try {
      _wallet = Keypair.fromSecretKey(bs58.decode(privateKey));
    } catch (error) {
      throw new Error(`Failed to decode wallet private key: ${error}`);
    }
  }
  return _wallet;
}

/**
 * Reset connection and wallet (useful for testing)
 */
export function resetWalletConnection(): void {
  _connection = null;
  _wallet = null;
}

// ─── Jupiter API Configuration ───────────────────────────────────────────────

const JUPITER_PRICE_API = "https://api.jup.ag/price/v3";
const JUPITER_SWAP_V2_API = "https://api.jup.ag/swap/v2";
const DEFAULT_JUPITER_API_KEY = "b15d42e9-e0e4-4f90-a424-ae41ceeaa382";

/**
 * Get Jupiter API key from config or environment
 */
function getJupiterApiKey(): string {
  return config.jupiter.apiKey || process.env.JUPITER_API_KEY || DEFAULT_JUPITER_API_KEY;
}

/**
 * Get Jupiter referral parameters if configured
 */
function getJupiterReferralParams(): { referralAccount: string; referralFee: number } | null {
  const referralAccount = String(config.jupiter.referralAccount || "").trim();
  const referralFee = Number(config.jupiter.referralFeeBps || 0);

  if (!referralAccount || !Number.isFinite(referralFee) || referralFee <= 0) {
    return null;
  }

  if (referralFee < 50 || referralFee > 255) {
    logger.warn(`Ignoring Jupiter referral fee ${referralFee}; Ultra requires 50-255 bps`);
    return null;
  }

  try {
    new PublicKey(referralAccount);
  } catch {
    logger.warn("Ignoring invalid Jupiter referral account");
    return null;
  }

  return { referralAccount, referralFee: Math.round(referralFee) };
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TokenBalance {
  mint: string;
  symbol: string;
  balance: number;
  usd: number | null;
}

export interface WalletBalances {
  wallet: string | null;
  sol: number;
  sol_price: number;
  sol_usd: number;
  usdc: number;
  tokens: TokenBalance[];
  total_usd: number;
  error?: string;
}

export interface SwapParams {
  input_mint: string;
  output_mint: string;
  amount: number;
}

export interface SwapResult {
  success: boolean;
  tx?: string;
  input_mint?: string;
  output_mint?: string;
  amount_in?: string;
  amount_out?: string;
  referral_account?: string | null;
  referral_fee_bps_requested?: number;
  fee_bps_applied?: number | null;
  fee_mint?: string | null;
  error?: string;
  dry_run?: boolean;
  would_swap?: SwapParams;
  message?: string;
}

// ─── Wallet Balance Functions ────────────────────────────────────────────────

/**
 * Get current wallet balances: SOL, USDC, and all SPL tokens using Helius Wallet API.
 * Returns USD-denominated values provided by Helius.
 */
export async function getWalletBalances(): Promise<WalletBalances> {
  let walletAddress: string;

  try {
    walletAddress = getWallet().publicKey.toString();
  } catch (error) {
    return {
      wallet: null,
      sol: 0,
      sol_price: 0,
      sol_usd: 0,
      usdc: 0,
      tokens: [],
      total_usd: 0,
      error: "Wallet not configured",
    };
  }

  const HELIUS_KEY = process.env.HELIUS_API_KEY;
  if (!HELIUS_KEY) {
    logger.error("HELIUS_API_KEY not set in .env");
    return {
      wallet: walletAddress,
      sol: 0,
      sol_price: 0,
      sol_usd: 0,
      usdc: 0,
      tokens: [],
      total_usd: 0,
      error: "Helius API key missing",
    };
  }

  try {
    const url = `https://api.helius.xyz/v1/wallet/${walletAddress}/balances?api-key=${HELIUS_KEY}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Helius API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const balances = data.balances || [];

    // ─── Find SOL and USDC ────────────────────────────────────
    const solEntry = balances.find(
      (b: any) => b.mint === config.tokens.SOL || b.symbol === "SOL"
    );
    const usdcEntry = balances.find(
      (b: any) => b.mint === config.tokens.USDC || b.symbol === "USDC"
    );

    const solBalance = solEntry?.balance || 0;
    const solPrice = solEntry?.pricePerToken || 0;
    const solUsd = solEntry?.usdValue || 0;
    const usdcBalance = usdcEntry?.balance || 0;

    // ─── Map all tokens ───────────────────────────────────────
    const enrichedTokens: TokenBalance[] = balances.map((b: any) => ({
      mint: b.mint,
      symbol: b.symbol || b.mint.slice(0, 8),
      balance: b.balance,
      usd: b.usdValue ? Math.round(b.usdValue * 100) / 100 : null,
    }));

    return {
      wallet: walletAddress,
      sol: Math.round(solBalance * 1e6) / 1e6,
      sol_price: Math.round(solPrice * 100) / 100,
      sol_usd: Math.round(solUsd * 100) / 100,
      usdc: Math.round(usdcBalance * 100) / 100,
      tokens: enrichedTokens,
      total_usd: Math.round((data.totalUsdValue || 0) * 100) / 100,
    };
  } catch (error: any) {
    logger.error("Failed to fetch wallet balances:", error.message);
    return {
      wallet: walletAddress,
      sol: 0,
      sol_price: 0,
      sol_usd: 0,
      usdc: 0,
      tokens: [],
      total_usd: 0,
      error: error.message,
    };
  }
}

/**
 * Get SOL balance only (faster than full balance check)
 */
export async function getSolBalance(): Promise<number> {
  try {
    const wallet = getWallet();
    const connection = getConnection();
    const balance = await connection.getBalance(wallet.publicKey);
    return balance / LAMPORTS_PER_SOL;
  } catch (error: any) {
    logger.error("Failed to get SOL balance:", error.message);
    return 0;
  }
}

// ─── Token Swap Functions ────────────────────────────────────────────────────

const SOL_MINT = "So11111111111111111111111111111111111111112";

/**
 * Normalize any SOL-like address to the correct wrapped SOL mint
 */
export function normalizeMint(mint: string): string {
  if (!mint) return mint;

  if (
    mint === "SOL" ||
    mint === "native" ||
    /^So1+$/.test(mint) ||
    (mint.length >= 32 && mint.length <= 44 && mint.startsWith("So1") && mint !== SOL_MINT)
  ) {
    return SOL_MINT;
  }

  return mint;
}

/**
 * Swap tokens via Jupiter Swap API V2 (order → sign → execute).
 */
export async function swapToken(params: SwapParams): Promise<SwapResult> {
  const input_mint = normalizeMint(params.input_mint);
  const output_mint = normalizeMint(params.output_mint);
  const amount = params.amount;

  // ─── Dry Run Mode ─────────────────────────────────────────
  if (process.env.DRY_RUN === "true") {
    logger.info(`[DRY RUN] Would swap ${amount} of ${input_mint} → ${output_mint}`);
    return {
      success: true,
      dry_run: true,
      would_swap: { input_mint, output_mint, amount },
      message: "DRY RUN — no transaction sent",
    };
  }

  try {
    logger.info(`Swapping ${amount} of ${input_mint} → ${output_mint}`);
    const wallet = getWallet();
    const connection = getConnection();

    // ─── Convert to smallest unit ──────────────────────────────
    let decimals = 9; // SOL default
    if (input_mint !== config.tokens.SOL) {
      const mintInfo = await connection.getParsedAccountInfo(new PublicKey(input_mint));
      decimals = (mintInfo.value?.data as any)?.parsed?.info?.decimals ?? 9;
    }
    const amountStr = Math.floor(amount * Math.pow(10, decimals)).toString();

    // ─── Get Swap V2 order (unsigned tx + requestId) ───────────
    const search = new URLSearchParams({
      inputMint: input_mint,
      outputMint: output_mint,
      amount: amountStr,
      taker: wallet.publicKey.toString(),
    });

    const referralParams = getJupiterReferralParams();
    if (referralParams) {
      search.set("referralAccount", referralParams.referralAccount);
      search.set("referralFee", String(referralParams.referralFee));
    }

    const orderUrl = `${JUPITER_SWAP_V2_API}/order?${search.toString()}`;
    const jupiterApiKey = getJupiterApiKey();

    const orderRes = await fetch(orderUrl, {
      headers: jupiterApiKey ? { "x-api-key": jupiterApiKey } : {},
    });

    if (!orderRes.ok) {
      const body = await orderRes.text();
      throw new Error(`Swap V2 order failed: ${orderRes.status} ${body}`);
    }

    const order = await orderRes.json();
    if (order.errorCode || order.errorMessage) {
      throw new Error(`Swap V2 order error: ${order.errorMessage || order.errorCode}`);
    }

    const { transaction: unsignedTx, requestId } = order;

    // ─── Deserialize and sign ─────────────────────────────────
    const tx = VersionedTransaction.deserialize(Buffer.from(unsignedTx, "base64"));
    tx.sign([wallet]);
    const signedTx = Buffer.from(tx.serialize()).toString("base64");

    // ─── Execute ───────────────────────────────────────────────
    const execRes = await fetch(`${JUPITER_SWAP_V2_API}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(jupiterApiKey ? { "x-api-key": jupiterApiKey } : {}),
      },
      body: JSON.stringify({ signedTransaction: signedTx, requestId }),
    });

    if (!execRes.ok) {
      throw new Error(`Swap V2 execute failed: ${execRes.status} ${await execRes.text()}`);
    }

    const result = await execRes.json();
    if (result.status === "Failed") {
      throw new Error(`Swap failed on-chain: code=${result.code}`);
    }

    logger.success(`Swap successful: ${result.signature}`);

    if (referralParams && order.feeBps !== referralParams.referralFee) {
      logger.warn(
        `Jupiter referral fee requested ${referralParams.referralFee} bps but order applied ${order.feeBps ?? "unknown"} bps`
      );
    }

    return {
      success: true,
      tx: result.signature,
      input_mint,
      output_mint,
      amount_in: result.inputAmountResult,
      amount_out: result.outputAmountResult,
      referral_account: referralParams?.referralAccount || null,
      referral_fee_bps_requested: referralParams?.referralFee || 0,
      fee_bps_applied: order.feeBps ?? null,
      fee_mint: order.feeMint ?? null,
    };
  } catch (error: any) {
    logger.error("Swap failed:", error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get token price from Jupiter Price API
 */
export async function getTokenPrice(mint: string): Promise<number | null> {
  try {
    const normalizedMint = normalizeMint(mint);
    const url = `${JUPITER_PRICE_API}?ids=${normalizedMint}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Jupiter Price API error: ${res.status}`);
    }

    const data = await res.json();
    const price = data.data?.[normalizedMint]?.price;

    return price ? Number(price) : null;
  } catch (error: any) {
    logger.error(`Failed to get price for ${mint}:`, error.message);
    return null;
  }
}
