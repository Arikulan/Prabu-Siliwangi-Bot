/**
 * Type definitions for @prabu/meteora
 */

export interface MeteoraPosition {
  publicKey: string;
  poolAddress: string;
  tokenSymbol?: string;
  pnl?: number;
  inRange?: boolean;
  deployedAmount?: number;
  claimableFees?: number;
  lowerBin?: number;
  upperBin?: number;
  activeBin?: number;
}

export interface PoolInfo {
  address: string;
  tokenX: string;
  tokenY: string;
  tvl: number;
  volume24h?: number;
  fees24h?: number;
}

export interface CloseResult {
  success: boolean;
  error?: string;
  amountRecovered?: number;
  feesCollected?: number;
  txHash?: string;
}

export interface ClaimResult {
  success: boolean;
  error?: string;
  feesCollected?: number;
  txHash?: string;
}
