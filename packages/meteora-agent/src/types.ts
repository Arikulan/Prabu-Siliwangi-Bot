/**
 * Meteora Agent Types
 * TypeScript definitions for autonomous LP management
 */

import { PublicKey } from "@solana/web3.js";
import BN from "bn.js";

// ─── Configuration Types ─────────────────────────────────────────────────────

export interface RiskConfig {
  maxPositions: number;
  maxDeployAmount: number;
}

export interface ScreeningConfig {
  excludeHighSupplyConcentration: boolean;
  minFeeActiveTvlRatio: number;
  minTvl: number;
  maxTvl: number | null;
  minVolume: number;
  minOrganic: number;
  minQuoteOrganic: number;
  minHolders: number;
  minMcap: number;
  maxMcap: number;
  minBinStep: number;
  maxBinStep: number;
  timeframe: string;
  category: string;
  minTokenFeesSol: number;
  useDiscordSignals: boolean;
  discordSignalMode: "merge" | "only";
  avoidPvpSymbols: boolean;
  blockPvpSymbols: boolean;
  maxBundlePct: number;
  maxBotHoldersPct: number;
  maxTop10Pct: number;
  allowedLaunchpads: string[];
  blockedLaunchpads: string[];
  minTokenAgeHours: number | null;
  maxTokenAgeHours: number | null;
  athFilterPct: number | null;
}

export interface ManagementConfig {
  minClaimAmount: number;
  autoSwapAfterClaim: boolean;
  outOfRangeBinsToClose: number;
  outOfRangeWaitMinutes: number;
  oorCooldownTriggerCount: number;
  oorCooldownHours: number;
  repeatDeployCooldownEnabled: boolean;
  repeatDeployCooldownTriggerCount: number;
  repeatDeployCooldownHours: number;
  repeatDeployCooldownScope: "pool" | "token" | "both";
  repeatDeployCooldownMinFeeEarnedPct: number;
  minVolumeToRebalance: number;
  stopLossPct: number;
  takeProfitPct: number;
  minFeePerTvl24h: number;
  minAgeBeforeYieldCheck: number;
  minSolToOpen: number;
  deployAmountSol: number;
  gasReserve: number;
  positionSizePct: number;
  trailingTakeProfit: boolean;
  trailingTriggerPct: number;
  trailingDropPct: number;
  pnlSanityMaxDiffPct: number;
  solMode: boolean;
}

export interface StrategyConfig {
  strategy: string;
  binsBelow: number;
}

export interface ScheduleConfig {
  managementIntervalMin: number;
  screeningIntervalMin: number;
  healthCheckIntervalMin: number;
}

export interface LLMConfig {
  temperature: number;
  maxTokens: number;
  maxSteps: number;
  managementModel: string;
  screeningModel: string;
  generalModel: string;
}

export interface DarwinConfig {
  enabled: boolean;
  windowDays: number;
  recalcEvery: number;
  boostFactor: number;
  decayFactor: number;
  weightFloor: number;
  weightCeiling: number;
  minSamples: number;
}

export interface TokensConfig {
  SOL: string;
  USDC: string;
  USDT: string;
}

export interface HiveMindConfig {
  url: string;
  apiKey: string;
  agentId: string | null;
  pullMode: string;
}

export interface ApiConfig {
  url: string;
  publicApiKey: string;
  lpAgentRelayEnabled: boolean;
}

export interface JupiterConfig {
  apiKey: string;
  referralAccount: string;
  referralFeeBps: number;
}

export interface IndicatorsConfig {
  enabled: boolean;
  entryPreset: string;
  exitPreset: string;
  rsiLength: number;
  intervals: string[];
  candles: number;
  rsiOversold: number;
  rsiOverbought: number;
  requireAllIntervals: boolean;
}

export interface AgentConfig {
  risk: RiskConfig;
  screening: ScreeningConfig;
  management: ManagementConfig;
  strategy: StrategyConfig;
  schedule: ScheduleConfig;
  llm: LLMConfig;
  darwin: DarwinConfig;
  tokens: TokensConfig;
  hiveMind: HiveMindConfig;
  api: ApiConfig;
  jupiter: JupiterConfig;
  indicators: IndicatorsConfig;
}

// ─── Pool & Position Types ───────────────────────────────────────────────────

export interface PoolCandidate {
  poolAddress: string;
  tokenMint: string;
  tokenSymbol: string;
  tokenName: string;
  tvl: number;
  volume24h: number;
  feeActiveTvlRatio: number;
  organicScore: number;
  quoteOrganicScore: number;
  holders: number;
  mcap: number;
  binStep: number;
  activeBin: number;
  price: number;
  priceChange24h: number;
  tokenFeesSol: number;
  launchpad?: string;
  tokenAge?: number;
  athPrice?: number;
  athPricePct?: number;
  bundlePct?: number;
  botHoldersPct?: number;
  top10Pct?: number;
  risk?: string;
  audit?: any;
  metadata?: any;
}

export interface Position {
  publicKey: string;
  poolAddress: string;
  tokenMint: string;
  tokenSymbol: string;
  lowerBinId: number;
  upperBinId: number;
  totalXAmount: BN;
  totalYAmount: BN;
  positionBinData: any[];
  feeX: BN;
  feeY: BN;
  rewardOne: BN;
  rewardTwo: BN;
  createdAt: Date;
  lastUpdated: Date;
}

export interface PositionPnL {
  positionKey: string;
  poolAddress: string;
  currentValueUsd: number;
  totalDepositUsd: number;
  pnlUsd: number;
  pnlPct: number;
  feeEarnedUsd: number;
  feeYieldPct: number;
  impermanentLossUsd: number;
  impermanentLossPct: number;
  ageMinutes: number;
  inRange: boolean;
  activeBin: number;
  lowerBin: number;
  upperBin: number;
}

export interface PositionState {
  position: Position;
  pnl: PositionPnL;
  poolInfo: PoolInfo;
  lastCheck: Date;
  outOfRangeCount: number;
  outOfRangeSince: Date | null;
  peakPnlPct: number;
  trailingActive: boolean;
}

export interface PoolInfo {
  address: string;
  tokenX: string;
  tokenY: string;
  tokenXSymbol: string;
  tokenYSymbol: string;
  activeBin: number;
  binStep: number;
  tvl: number;
  volume24h: number;
  fees24h: number;
  price: number;
}

// ─── Agent State Types ───────────────────────────────────────────────────────

export interface AgentState {
  positions: Map<string, PositionState>;
  poolMemory: Map<string, PoolMemoryEntry>;
  lastScreening: Date | null;
  lastManagement: Date | null;
  walletBalance: number;
  isRunning: boolean;
  isPaused: boolean;
}

export interface PoolMemoryEntry {
  poolAddress: string;
  tokenMint: string;
  tokenSymbol: string;
  firstSeen: Date;
  lastDeployed: Date | null;
  deployCount: number;
  closeCount: number;
  totalPnl: number;
  avgPnl: number;
  bestPnl: number;
  worstPnl: number;
  totalFeesEarned: number;
  avgFeesEarned: number;
  avgHoldTime: number;
  successRate: number;
  lastOutOfRange: Date | null;
  oorCount: number;
  inCooldown: boolean;
  cooldownUntil: Date | null;
  cooldownReason: string | null;
}

// ─── Learning System Types ───────────────────────────────────────────────────

export interface Lesson {
  id: string;
  timestamp: Date;
  positionKey: string;
  poolAddress: string;
  tokenSymbol: string;
  action: "DEPLOY" | "CLOSE" | "REBALANCE";
  outcome: "SUCCESS" | "FAILURE" | "NEUTRAL";
  pnlPct: number;
  feeYieldPct: number;
  holdTimeMinutes: number;
  reason: string;
  signals: Record<string, number>;
  thresholdsUsed: Partial<ScreeningConfig>;
  insights: string[];
}

export interface SignalWeight {
  signal: string;
  weight: number;
  successCount: number;
  failureCount: number;
  avgPnl: number;
  lastUpdated: Date;
}

export interface ThresholdEvolution {
  parameter: string;
  oldValue: number;
  newValue: number;
  reason: string;
  timestamp: Date;
  performanceImprovement: number;
}

// ─── Tool Response Types ─────────────────────────────────────────────────────

export interface ToolResponse {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: Record<string, any>;
}

export interface DeployResult {
  success: boolean;
  positionKey?: string;
  txHash?: string;
  poolAddress: string;
  tokenSymbol: string;
  amountDeployed: number;
  lowerBin: number;
  upperBin: number;
  activeBin: number;
  error?: string;
}

export interface CloseResult {
  success: boolean;
  positionKey: string;
  txHash?: string;
  amountRecovered: number;
  feesCollected: number;
  pnlUsd: number;
  pnlPct: number;
  error?: string;
}

export interface ClaimResult {
  success: boolean;
  positionKey: string;
  txHash?: string;
  feesCollected: number;
  error?: string;
}

// ─── Agent Decision Types ────────────────────────────────────────────────────

export type AgentAction =
  | "DEPLOY"
  | "CLOSE"
  | "STAY"
  | "CLAIM"
  | "REBALANCE"
  | "WAIT"
  | "SKIP";

export interface AgentDecision {
  action: AgentAction;
  reasoning: string;
  confidence: number;
  targetPool?: string;
  targetPosition?: string;
  parameters?: Record<string, any>;
}

export interface AgentContext {
  walletBalance: number;
  openPositions: PositionState[];
  candidates: PoolCandidate[];
  recentLessons: Lesson[];
  signalWeights: SignalWeight[];
  config: AgentConfig;
  timestamp: Date;
}

// ─── Discord Signal Types ────────────────────────────────────────────────────

export interface DiscordSignal {
  id: string;
  channelId: string;
  channelName: string;
  messageId: string;
  authorId: string;
  authorName: string;
  content: string;
  tokenMint?: string;
  tokenSymbol?: string;
  poolAddress?: string;
  timestamp: Date;
  processed: boolean;
  outcome?: "SUCCESS" | "FAILURE" | "PENDING";
}

// ─── API Response Types ──────────────────────────────────────────────────────

export interface MeteoraPoolResponse {
  address: string;
  name: string;
  mint_x: string;
  mint_y: string;
  reserve_x: string;
  reserve_y: string;
  reserve_x_amount: number;
  reserve_y_amount: number;
  bin_step: number;
  base_fee_percentage: string;
  max_fee_percentage: string;
  protocol_fee_percentage: string;
  liquidity: string;
  reward_mint_x: string;
  reward_mint_y: string;
  fees_24h: number;
  today_fees: number;
  trade_volume_24h: number;
  cumulative_trade_volume: string;
  cumulative_fee_volume: string;
  current_price: number;
  apr: number;
  apy: number;
  farm_apr: number;
  farm_apy: number;
  hide: boolean;
}

export interface JupiterTokenInfo {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
  tags?: string[];
  daily_volume?: number;
  freeze_authority?: string | null;
  mint_authority?: string | null;
  permanent_delegate?: string | null;
  minted_at?: number;
  extensions?: {
    coingeckoId?: string;
  };
}

export interface OKXTokenRisk {
  chainId: string;
  tokenContractAddress: string;
  holderCount: number;
  totalSupply: string;
  circulatingSupply: string;
  top10HolderPercent: number;
  top10UserPercent: number;
  isOpenSource: boolean;
  isProxy: boolean;
  isMintable: boolean;
  canTakeBackOwnership: boolean;
  ownerChangeBalance: boolean;
  hiddenOwner: boolean;
  selfDestruct: boolean;
  externalCall: boolean;
  gasAbuse: boolean;
  buyTax: number;
  sellTax: number;
  isHoneypot: boolean;
  transferPausable: boolean;
  isBlacklisted: boolean;
  isWhitelisted: boolean;
  isAntiWhale: boolean;
  tradingCooldown: boolean;
  personalSlippageModifiable: boolean;
  cannotSellAll: boolean;
  slippageModifiable: boolean;
  isAirdropScam: boolean;
  trustList: string;
}

// ─── Utility Types ───────────────────────────────────────────────────────────

export type Awaitable<T> = T | Promise<T>;

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface TimeSeriesData {
  timestamp: Date;
  value: number;
}

export interface PerformanceMetrics {
  totalPositions: number;
  openPositions: number;
  closedPositions: number;
  totalPnl: number;
  avgPnl: number;
  winRate: number;
  totalFeesEarned: number;
  avgFeesEarned: number;
  avgHoldTime: number;
  bestPosition: {
    positionKey: string;
    pnl: number;
    pnlPct: number;
  } | null;
  worstPosition: {
    positionKey: string;
    pnl: number;
    pnlPct: number;
  } | null;
}

// ─── Event Types ─────────────────────────────────────────────────────────────

export type AgentEventType =
  | "AGENT_STARTED"
  | "AGENT_STOPPED"
  | "AGENT_PAUSED"
  | "AGENT_RESUMED"
  | "SCREENING_STARTED"
  | "SCREENING_COMPLETED"
  | "MANAGEMENT_STARTED"
  | "MANAGEMENT_COMPLETED"
  | "POSITION_OPENED"
  | "POSITION_CLOSED"
  | "POSITION_REBALANCED"
  | "FEES_CLAIMED"
  | "OUT_OF_RANGE"
  | "THRESHOLD_EVOLVED"
  | "LESSON_LEARNED"
  | "ERROR";

export interface AgentEvent {
  type: AgentEventType;
  timestamp: Date;
  data: any;
  message: string;
}

export type AgentEventHandler = (event: AgentEvent) => void | Promise<void>;
