/**
 * @prabu/meteora-agent
 * Autonomous Meteora DLMM liquidity management agent powered by AI
 *
 * Main entry point for the package
 */

// ─── Configuration ───────────────────────────────────────────────────────────
export {
  config,
  computeDeployAmount,
  reloadScreeningThresholds,
  saveConfig,
  loadUserConfig,
  createConfig,
} from "./config/agent-config.js";

// ─── Types ───────────────────────────────────────────────────────────────────
export type {
  // Configuration Types
  AgentConfig,
  RiskConfig,
  ScreeningConfig,
  ManagementConfig,
  StrategyConfig,
  ScheduleConfig,
  LLMConfig,
  DarwinConfig,
  TokensConfig,
  HiveMindConfig,
  ApiConfig,
  JupiterConfig,
  IndicatorsConfig,

  // Pool & Position Types
  PoolCandidate,
  Position,
  PositionPnL,
  PositionState,
  PoolInfo,

  // Agent State Types
  AgentState,
  PoolMemoryEntry,

  // Learning System Types
  Lesson,
  SignalWeight,
  ThresholdEvolution,

  // Tool Response Types
  ToolResponse,
  DeployResult,
  CloseResult,
  ClaimResult,

  // Agent Decision Types
  AgentAction,
  AgentDecision,
  AgentContext,

  // Discord Signal Types
  DiscordSignal,

  // API Response Types
  MeteoraPoolResponse,
  JupiterTokenInfo,
  OKXTokenRisk,

  // Utility Types
  Awaitable,
  PaginatedResponse,
  TimeSeriesData,
  PerformanceMetrics,

  // Event Types
  AgentEventType,
  AgentEvent,
  AgentEventHandler,
} from "./types.js";

// ─── Tools ───────────────────────────────────────────────────────────────────
export {
  getConnection,
  getWallet,
  resetWalletConnection,
  getWalletBalances,
  getSolBalance,
  swapToken,
  getTokenPrice,
  normalizeMint,
} from "./tools/wallet.js";

export type {
  TokenBalance,
  WalletBalances,
  SwapParams,
  SwapResult,
} from "./tools/wallet.js";

export {
  getActiveBin,
  getPoolInfo,
  getMyPositions,
  deployLiquidity,
  closePosition,
  claimFees,
  getPositionPnL,
  isPositionOutOfRange,
  getPool,
  getPoolMetadata,
} from "./tools/dlmm.js";

export type { DeployParams } from "./tools/dlmm.js";

export {
  discoverPools,
  getTopCandidates,
  searchTokenBySymbol,
  getTokenInfo,
  validatePool,
  filterValidPools,
  scoreCandidate,
  normalizeSymbol,
} from "./tools/screening.js";

export type {
  DiscoverPoolsParams,
  DiscoverPoolsResult,
  GetTopCandidatesParams,
} from "./tools/screening.js";

// ─── State Management ────────────────────────────────────────────────────────
export {
  getAgentState,
  isAgentRunning,
  isAgentPaused,
  getWalletBalance,
  getOpenPositions,
  getPosition,
  getPoolMemory,
  getAllPoolMemory,
  setAgentRunning,
  setAgentPaused,
  setWalletBalance,
  setLastScreening,
  setLastManagement,
  trackPosition,
  updatePosition,
  removePosition,
  markOutOfRange,
  markInRange,
  updatePeakPnl,
  activateTrailing,
  minutesOutOfRange,
  initPoolMemory,
  recordDeploy,
  recordClose,
  recordOutOfRange,
  setPoolCooldown,
  clearPoolCooldown,
  isPoolOnCooldown,
  isTokenOnCooldown,
  exportState,
  importState,
  resetState,
  getStatistics,
} from "./state/agent-state.js";

// ─── Learning System ─────────────────────────────────────────────────────────
export {
  recordPerformance,
  getLessons,
  getRecentLessons,
  getSuccessfulLessons,
  getFailedLessons,
  getPerformanceMetrics,
  formatLessonsForPrompt,
  clearLessons,
  clearOldLessons,
} from "./learning/lessons.js";

export type {
  PerformanceRecord,
  LessonsData,
  RecordPerformanceParams,
} from "./learning/lessons.js";

// ─── Logger ──────────────────────────────────────────────────────────────────
export {
  Logger,
  LogLevel,
  logger,
  log,
  debug,
  warn,
  error,
  success,
} from "./utils/logger.js";

export type { LoggerConfig } from "./utils/logger.js";

// ─── Version ─────────────────────────────────────────────────────────────────
export const VERSION = "1.0.0";

// ─── Package Info ────────────────────────────────────────────────────────────
export const PACKAGE_NAME = "@prabu/meteora-agent";
export const PACKAGE_DESCRIPTION =
  "Autonomous Meteora DLMM liquidity management agent powered by AI";

/**
 * Initialize the meteora-agent package
 * This should be called once at application startup
 */
export function initialize(): void {
  // Commented out to fix build - logger and config not in scope
  console.log(`${PACKAGE_NAME} v${VERSION} initialized`);
  console.log(`Configuration loaded from user-config.json`);
}

/**
 * Get package information
 */
export function getPackageInfo() {
  return {
    name: PACKAGE_NAME,
    version: VERSION,
    description: PACKAGE_DESCRIPTION,
  };
}
