/**
 * Agent State Management
 * Manages agent runtime state, positions, and pool memory
 */

import { logger } from "../utils/logger.js";
import type {
  AgentState,
  PositionState,
  PoolMemoryEntry,
  Position,
  PositionPnL,
  PoolInfo,
} from "../types.js";

// ─── Global State ────────────────────────────────────────────────────────────

let agentState: AgentState = {
  positions: new Map(),
  poolMemory: new Map(),
  lastScreening: null,
  lastManagement: null,
  walletBalance: 0,
  isRunning: false,
  isPaused: false,
};

// ─── State Getters ───────────────────────────────────────────────────────────

export function getAgentState(): AgentState {
  return agentState;
}

export function isAgentRunning(): boolean {
  return agentState.isRunning;
}

export function isAgentPaused(): boolean {
  return agentState.isPaused;
}

export function getWalletBalance(): number {
  return agentState.walletBalance;
}

export function getOpenPositions(): PositionState[] {
  return Array.from(agentState.positions.values());
}

export function getPosition(positionKey: string): PositionState | undefined {
  return agentState.positions.get(positionKey);
}

export function getPoolMemory(poolAddress: string): PoolMemoryEntry | undefined {
  return agentState.poolMemory.get(poolAddress);
}

export function getAllPoolMemory(): PoolMemoryEntry[] {
  return Array.from(agentState.poolMemory.values());
}

// ─── State Setters ───────────────────────────────────────────────────────────

export function setAgentRunning(running: boolean): void {
  agentState.isRunning = running;
  logger.info(`Agent ${running ? "started" : "stopped"}`);
}

export function setAgentPaused(paused: boolean): void {
  agentState.isPaused = paused;
  logger.info(`Agent ${paused ? "paused" : "resumed"}`);
}

export function setWalletBalance(balance: number): void {
  agentState.walletBalance = balance;
}

export function setLastScreening(date: Date): void {
  agentState.lastScreening = date;
}

export function setLastManagement(date: Date): void {
  agentState.lastManagement = date;
}

// ─── Position Management ─────────────────────────────────────────────────────

export function trackPosition(
  position: Position,
  pnl: PositionPnL,
  poolInfo: PoolInfo
): void {
  const positionState: PositionState = {
    position,
    pnl,
    poolInfo,
    lastCheck: new Date(),
    outOfRangeCount: 0,
    outOfRangeSince: null,
    peakPnlPct: pnl.pnlPct,
    trailingActive: false,
  };

  agentState.positions.set(position.publicKey, positionState);
  logger.info(`Tracking position ${position.publicKey.slice(0, 8)} for ${poolInfo.tokenXSymbol}`);
}

export function updatePosition(
  positionKey: string,
  updates: Partial<PositionState>
): void {
  const existing = agentState.positions.get(positionKey);
  if (!existing) {
    logger.warn(`Cannot update non-existent position ${positionKey}`);
    return;
  }

  agentState.positions.set(positionKey, {
    ...existing,
    ...updates,
    lastCheck: new Date(),
  });
}

export function removePosition(positionKey: string): void {
  const removed = agentState.positions.delete(positionKey);
  if (removed) {
    logger.info(`Removed position ${positionKey.slice(0, 8)} from tracking`);
  }
}

export function markOutOfRange(positionKey: string): void {
  const position = agentState.positions.get(positionKey);
  if (!position) return;

  position.outOfRangeCount++;
  if (!position.outOfRangeSince) {
    position.outOfRangeSince = new Date();
  }
  position.lastCheck = new Date();

  agentState.positions.set(positionKey, position);
  logger.warn(
    `Position ${positionKey.slice(0, 8)} out of range (count: ${position.outOfRangeCount})`
  );
}

export function markInRange(positionKey: string): void {
  const position = agentState.positions.get(positionKey);
  if (!position) return;

  position.outOfRangeCount = 0;
  position.outOfRangeSince = null;
  position.lastCheck = new Date();

  agentState.positions.set(positionKey, position);
  logger.info(`Position ${positionKey.slice(0, 8)} back in range`);
}

export function updatePeakPnl(positionKey: string, pnlPct: number): void {
  const position = agentState.positions.get(positionKey);
  if (!position) return;

  if (pnlPct > position.peakPnlPct) {
    position.peakPnlPct = pnlPct;
    logger.debug(`Position ${positionKey.slice(0, 8)} new peak PnL: ${pnlPct.toFixed(2)}%`);
  }

  agentState.positions.set(positionKey, position);
}

export function activateTrailing(positionKey: string): void {
  const position = agentState.positions.get(positionKey);
  if (!position) return;

  position.trailingActive = true;
  agentState.positions.set(positionKey, position);
  logger.info(`Trailing take profit activated for ${positionKey.slice(0, 8)}`);
}

export function minutesOutOfRange(positionKey: string): number {
  const position = agentState.positions.get(positionKey);
  if (!position || !position.outOfRangeSince) return 0;

  const now = new Date();
  const diff = now.getTime() - position.outOfRangeSince.getTime();
  return Math.floor(diff / 60000);
}

// ─── Pool Memory Management ──────────────────────────────────────────────────

export function initPoolMemory(
  poolAddress: string,
  tokenMint: string,
  tokenSymbol: string
): void {
  if (agentState.poolMemory.has(poolAddress)) return;

  const entry: PoolMemoryEntry = {
    poolAddress,
    tokenMint,
    tokenSymbol,
    firstSeen: new Date(),
    lastDeployed: null,
    deployCount: 0,
    closeCount: 0,
    totalPnl: 0,
    avgPnl: 0,
    bestPnl: 0,
    worstPnl: 0,
    totalFeesEarned: 0,
    avgFeesEarned: 0,
    avgHoldTime: 0,
    successRate: 0,
    lastOutOfRange: null,
    oorCount: 0,
    inCooldown: false,
    cooldownUntil: null,
    cooldownReason: null,
  };

  agentState.poolMemory.set(poolAddress, entry);
  logger.debug(`Initialized pool memory for ${tokenSymbol} (${poolAddress.slice(0, 8)})`);
}

export function recordDeploy(poolAddress: string): void {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory) return;

  memory.deployCount++;
  memory.lastDeployed = new Date();

  agentState.poolMemory.set(poolAddress, memory);
  logger.debug(`Recorded deploy to ${memory.tokenSymbol} (total: ${memory.deployCount})`);
}

export function recordClose(
  poolAddress: string,
  pnlUsd: number,
  feesEarned: number,
  holdTimeMinutes: number
): void {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory) return;

  memory.closeCount++;
  memory.totalPnl += pnlUsd;
  memory.totalFeesEarned += feesEarned;

  // Update averages
  memory.avgPnl = memory.totalPnl / memory.closeCount;
  memory.avgFeesEarned = memory.totalFeesEarned / memory.closeCount;
  memory.avgHoldTime =
    (memory.avgHoldTime * (memory.closeCount - 1) + holdTimeMinutes) / memory.closeCount;

  // Update best/worst
  if (pnlUsd > memory.bestPnl) memory.bestPnl = pnlUsd;
  if (pnlUsd < memory.worstPnl) memory.worstPnl = pnlUsd;

  // Update success rate
  const successCount = memory.closeCount > 0 ? Math.max(0, memory.totalPnl) : 0;
  memory.successRate = memory.closeCount > 0 ? (successCount / memory.closeCount) * 100 : 0;

  agentState.poolMemory.set(poolAddress, memory);
  logger.info(
    `Recorded close for ${memory.tokenSymbol}: PnL ${pnlUsd.toFixed(2)} USD, ` +
      `Fees ${feesEarned.toFixed(2)} USD, Hold ${holdTimeMinutes}m`
  );
}

export function recordOutOfRange(poolAddress: string): void {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory) return;

  memory.oorCount++;
  memory.lastOutOfRange = new Date();

  agentState.poolMemory.set(poolAddress, memory);
}

export function setPoolCooldown(
  poolAddress: string,
  hours: number,
  reason: string
): void {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory) return;

  const cooldownUntil = new Date();
  cooldownUntil.setHours(cooldownUntil.getHours() + hours);

  memory.inCooldown = true;
  memory.cooldownUntil = cooldownUntil;
  memory.cooldownReason = reason;

  agentState.poolMemory.set(poolAddress, memory);
  logger.warn(
    `Pool ${memory.tokenSymbol} on cooldown until ${cooldownUntil.toISOString()}: ${reason}`
  );
}

export function clearPoolCooldown(poolAddress: string): void {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory) return;

  memory.inCooldown = false;
  memory.cooldownUntil = null;
  memory.cooldownReason = null;

  agentState.poolMemory.set(poolAddress, memory);
  logger.info(`Cooldown cleared for ${memory.tokenSymbol}`);
}

export function isPoolOnCooldown(poolAddress: string): boolean {
  const memory = agentState.poolMemory.get(poolAddress);
  if (!memory || !memory.inCooldown || !memory.cooldownUntil) return false;

  const now = new Date();
  if (now >= memory.cooldownUntil) {
    clearPoolCooldown(poolAddress);
    return false;
  }

  return true;
}

export function isTokenOnCooldown(tokenMint: string): boolean {
  for (const memory of agentState.poolMemory.values()) {
    if (memory.tokenMint === tokenMint && isPoolOnCooldown(memory.poolAddress)) {
      return true;
    }
  }
  return false;
}

// ─── State Persistence ───────────────────────────────────────────────────────

export function exportState(): string {
  const exportData = {
    positions: Array.from(agentState.positions.entries()),
    poolMemory: Array.from(agentState.poolMemory.entries()),
    lastScreening: agentState.lastScreening?.toISOString(),
    lastManagement: agentState.lastManagement?.toISOString(),
    walletBalance: agentState.walletBalance,
    isRunning: agentState.isRunning,
    isPaused: agentState.isPaused,
  };

  return JSON.stringify(exportData, null, 2);
}

export function importState(jsonData: string): void {
  try {
    const data = JSON.parse(jsonData);

    agentState.positions = new Map(data.positions || []);
    agentState.poolMemory = new Map(data.poolMemory || []);
    agentState.lastScreening = data.lastScreening ? new Date(data.lastScreening) : null;
    agentState.lastManagement = data.lastManagement ? new Date(data.lastManagement) : null;
    agentState.walletBalance = data.walletBalance || 0;
    agentState.isRunning = data.isRunning || false;
    agentState.isPaused = data.isPaused || false;

    logger.info("Agent state imported successfully");
  } catch (error: any) {
    logger.error("Failed to import agent state:", error.message);
    throw error;
  }
}

export function resetState(): void {
  agentState = {
    positions: new Map(),
    poolMemory: new Map(),
    lastScreening: null,
    lastManagement: null,
    walletBalance: 0,
    isRunning: false,
    isPaused: false,
  };

  logger.warn("Agent state reset");
}

// ─── Statistics ──────────────────────────────────────────────────────────────

export function getStatistics() {
  const positions = Array.from(agentState.positions.values());
  const poolMemories = Array.from(agentState.poolMemory.values());

  const totalDeployments = poolMemories.reduce((sum, m) => sum + m.deployCount, 0);
  const totalCloses = poolMemories.reduce((sum, m) => sum + m.closeCount, 0);
  const totalPnl = poolMemories.reduce((sum, m) => sum + m.totalPnl, 0);
  const totalFees = poolMemories.reduce((sum, m) => sum + m.totalFeesEarned, 0);

  const avgPnl = totalCloses > 0 ? totalPnl / totalCloses : 0;
  const avgFees = totalCloses > 0 ? totalFees / totalCloses : 0;

  const successfulCloses = poolMemories.filter((m) => m.avgPnl > 0).length;
  const winRate = totalCloses > 0 ? (successfulCloses / totalCloses) * 100 : 0;

  return {
    openPositions: positions.length,
    totalDeployments,
    totalCloses,
    totalPnl,
    totalFees,
    avgPnl,
    avgFees,
    winRate,
    poolsTracked: poolMemories.length,
    walletBalance: agentState.walletBalance,
    lastScreening: agentState.lastScreening,
    lastManagement: agentState.lastManagement,
  };
}
