/**
 * Learning System
 * Agent learns from position performance and derives lessons
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { logger } from "../utils/logger.js";
import type { Lesson, PerformanceMetrics } from "../types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LESSONS_FILE = path.join(__dirname, "../../../../data/lessons.json");
const MAX_LESSONS = 100;
const MIN_EVOLVE_POSITIONS = 5;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PerformanceRecord {
  position: string;
  pool: string;
  poolName: string;
  tokenSymbol: string;
  strategy: string;
  binRange: number;
  binStep: number;
  volatility: number;
  feeTvlRatio: number;
  organicScore: number;
  amountSol: number;
  feesEarnedUsd: number;
  finalValueUsd: number;
  initialValueUsd: number;
  minutesInRange: number;
  minutesHeld: number;
  closeReason: string;
  pnlUsd: number;
  pnlPct: number;
  rangeEfficiency: number;
  recordedAt: string;
}

export interface LessonsData {
  lessons: Lesson[];
  performance: PerformanceRecord[];
}

// ─── Storage ─────────────────────────────────────────────────────────────────

function ensureDataDir(): void {
  const dataDir = path.dirname(LESSONS_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function load(): LessonsData {
  ensureDataDir();

  if (!fs.existsSync(LESSONS_FILE)) {
    return { lessons: [], performance: [] };
  }

  try {
    const content = fs.readFileSync(LESSONS_FILE, "utf8");
    return JSON.parse(content);
  } catch (error: any) {
    logger.error("Failed to load lessons:", error.message);
    return { lessons: [], performance: [] };
  }
}

function save(data: LessonsData): void {
  ensureDataDir();

  try {
    // Keep only last MAX_LESSONS
    if (data.lessons.length > MAX_LESSONS) {
      data.lessons = data.lessons.slice(-MAX_LESSONS);
    }

    fs.writeFileSync(LESSONS_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error: any) {
    logger.error("Failed to save lessons:", error.message);
  }
}

// ─── Record Performance ──────────────────────────────────────────────────────

export interface RecordPerformanceParams {
  position: string;
  pool: string;
  poolName: string;
  tokenSymbol: string;
  strategy: string;
  binRange: number;
  binStep: number;
  volatility: number;
  feeTvlRatio: number;
  organicScore: number;
  amountSol: number;
  feesEarnedUsd: number;
  finalValueUsd: number;
  initialValueUsd: number;
  minutesInRange: number;
  minutesHeld: number;
  closeReason: string;
}

export function recordPerformance(params: RecordPerformanceParams): void {
  const data = load();

  // Calculate metrics
  const pnlUsd = params.finalValueUsd + params.feesEarnedUsd - params.initialValueUsd;
  const pnlPct = params.initialValueUsd > 0 ? (pnlUsd / params.initialValueUsd) * 100 : 0;
  const rangeEfficiency =
    params.minutesHeld > 0 ? (params.minutesInRange / params.minutesHeld) * 100 : 0;

  // Validate data
  if (pnlPct < -90 && !params.closeReason.toLowerCase().includes("stop loss")) {
    logger.warn(`Suspicious PnL record for ${params.poolName}: ${pnlPct.toFixed(2)}%`);
    return;
  }

  const record: PerformanceRecord = {
    ...params,
    pnlUsd: Math.round(pnlUsd * 100) / 100,
    pnlPct: Math.round(pnlPct * 100) / 100,
    rangeEfficiency: Math.round(rangeEfficiency * 10) / 10,
    recordedAt: new Date().toISOString(),
  };

  data.performance.push(record);

  // Derive lesson
  const lesson = deriveLesson(record);
  if (lesson) {
    data.lessons.push(lesson);
    logger.info(`New lesson learned: ${lesson.insights[0]}`);
  }

  save(data);

  logger.info(
    `Recorded performance for ${params.poolName}: ` +
      `PnL ${pnlPct.toFixed(2)}%, Fees ${params.feesEarnedUsd.toFixed(2)} USD, ` +
      `Range efficiency ${rangeEfficiency.toFixed(1)}%`
  );
}

// ─── Derive Lesson ───────────────────────────────────────────────────────────

function deriveLesson(perf: PerformanceRecord): Lesson | null {
  const feeYieldPct =
    perf.initialValueUsd > 0 ? (perf.feesEarnedUsd / perf.initialValueUsd) * 100 : 0;

  // Categorize outcome
  let outcome: "SUCCESS" | "FAILURE" | "NEUTRAL";
  if (perf.pnlPct >= 5 || (perf.pnlPct >= 0 && feeYieldPct >= 2)) {
    outcome = "SUCCESS";
  } else if (perf.pnlPct < -5) {
    outcome = "FAILURE";
  } else {
    outcome = "NEUTRAL";
  }

  // Skip neutral outcomes
  if (outcome === "NEUTRAL") return null;

  const insights: string[] = [];
  const signals: Record<string, number> = {
    feeTvlRatio: perf.feeTvlRatio,
    organicScore: perf.organicScore,
    volatility: perf.volatility,
    rangeEfficiency: perf.rangeEfficiency,
  };

  // Generate insights based on outcome
  if (outcome === "SUCCESS") {
    if (perf.rangeEfficiency > 80) {
      insights.push(
        `High range efficiency (${perf.rangeEfficiency.toFixed(1)}%) with ${perf.strategy} strategy worked well for ${perf.poolName}`
      );
    }
    if (feeYieldPct >= 3) {
      insights.push(
        `Strong fee yield (${feeYieldPct.toFixed(2)}%) from fee/TVL ratio ${perf.feeTvlRatio.toFixed(2)}`
      );
    }
    insights.push(
      `Successful deployment: ${perf.poolName} with ${perf.strategy} strategy, PnL +${perf.pnlPct.toFixed(2)}%`
    );
  } else if (outcome === "FAILURE") {
    if (perf.rangeEfficiency < 30) {
      insights.push(
        `Poor range efficiency (${perf.rangeEfficiency.toFixed(1)}%) - position went out of range too often. Consider wider bin range or different strategy.`
      );
    }
    if (perf.closeReason.toLowerCase().includes("volume")) {
      insights.push(
        `Volume collapse detected - fee/TVL ratio ${perf.feeTvlRatio.toFixed(2)} was insufficient`
      );
    }
    insights.push(
      `Failed deployment: ${perf.poolName} with ${perf.strategy} strategy, PnL ${perf.pnlPct.toFixed(2)}%. Reason: ${perf.closeReason}`
    );
  }

  if (insights.length === 0) return null;

  // Calculate confidence
  let confidence = 0.5;
  if (outcome === "SUCCESS") {
    confidence = feeYieldPct >= 1 || perf.pnlPct >= 3 ? 0.82 : 0.55;
  } else if (outcome === "FAILURE") {
    confidence = perf.pnlPct <= -5 || perf.rangeEfficiency <= 30 ? 0.88 : 0.65;
  }

  const lesson: Lesson = {
    id: `lesson_${Date.now()}`,
    timestamp: new Date(),
    positionKey: perf.position,
    poolAddress: perf.pool,
    tokenSymbol: perf.tokenSymbol,
    action: "CLOSE",
    outcome,
    pnlPct: perf.pnlPct,
    feeYieldPct,
    holdTimeMinutes: perf.minutesHeld,
    reason: perf.closeReason,
    signals,
    thresholdsUsed: {
      minFeeActiveTvlRatio: perf.feeTvlRatio,
      minOrganic: perf.organicScore,
    },
    insights,
  };

  return lesson;
}

// ─── Get Lessons ─────────────────────────────────────────────────────────────

export function getLessons(limit?: number): Lesson[] {
  const data = load();
  const lessons = data.lessons;

  if (limit) {
    return lessons.slice(-limit);
  }

  return lessons;
}

export function getRecentLessons(count: number = 10): Lesson[] {
  return getLessons(count);
}

export function getSuccessfulLessons(limit?: number): Lesson[] {
  const data = load();
  const successful = data.lessons.filter((l) => l.outcome === "SUCCESS");

  if (limit) {
    return successful.slice(-limit);
  }

  return successful;
}

export function getFailedLessons(limit?: number): Lesson[] {
  const data = load();
  const failed = data.lessons.filter((l) => l.outcome === "FAILURE");

  if (limit) {
    return failed.slice(-limit);
  }

  return failed;
}

// ─── Performance Metrics ─────────────────────────────────────────────────────

export function getPerformanceMetrics(): PerformanceMetrics {
  const data = load();
  const records = data.performance;

  if (records.length === 0) {
    return {
      totalPositions: 0,
      openPositions: 0,
      closedPositions: 0,
      totalPnl: 0,
      avgPnl: 0,
      winRate: 0,
      totalFeesEarned: 0,
      avgFeesEarned: 0,
      avgHoldTime: 0,
      bestPosition: null,
      worstPosition: null,
    };
  }

  const totalPnl = records.reduce((sum, r) => sum + r.pnlUsd, 0);
  const totalFees = records.reduce((sum, r) => sum + r.feesEarnedUsd, 0);
  const avgHoldTime = records.reduce((sum, r) => sum + r.minutesHeld, 0) / records.length;

  const winners = records.filter((r) => r.pnlPct > 0);
  const winRate = (winners.length / records.length) * 100;

  const bestRecord = records.reduce((best, r) =>
    r.pnlPct > (best?.pnlPct || -Infinity) ? r : best
  );

  const worstRecord = records.reduce((worst, r) =>
    r.pnlPct < (worst?.pnlPct || Infinity) ? r : worst
  );

  return {
    totalPositions: records.length,
    openPositions: 0,
    closedPositions: records.length,
    totalPnl: Math.round(totalPnl * 100) / 100,
    avgPnl: Math.round((totalPnl / records.length) * 100) / 100,
    winRate: Math.round(winRate * 10) / 10,
    totalFeesEarned: Math.round(totalFees * 100) / 100,
    avgFeesEarned: Math.round((totalFees / records.length) * 100) / 100,
    avgHoldTime: Math.round(avgHoldTime),
    bestPosition: {
      positionKey: bestRecord.position,
      pnl: bestRecord.pnlUsd,
      pnlPct: bestRecord.pnlPct,
    },
    worstPosition: {
      positionKey: worstRecord.position,
      pnl: worstRecord.pnlUsd,
      pnlPct: worstRecord.pnlPct,
    },
  };
}

// ─── Format for Prompt ───────────────────────────────────────────────────────

export function formatLessonsForPrompt(limit: number = 10): string {
  const lessons = getRecentLessons(limit);

  if (lessons.length === 0) {
    return "No lessons learned yet.";
  }

  const formatted = lessons.map((lesson, index) => {
    const outcome = lesson.outcome === "SUCCESS" ? "✅" : "❌";
    return (
      `${index + 1}. ${outcome} ${lesson.tokenSymbol} (${lesson.action})\n` +
      `   PnL: ${lesson.pnlPct.toFixed(2)}%, Fees: ${lesson.feeYieldPct.toFixed(2)}%\n` +
      `   ${lesson.insights.join("\n   ")}`
    );
  });

  return formatted.join("\n\n");
}

// ─── Clear Lessons ───────────────────────────────────────────────────────────

export function clearLessons(): void {
  const data: LessonsData = { lessons: [], performance: [] };
  save(data);
  logger.warn("All lessons cleared");
}

export function clearOldLessons(daysOld: number): void {
  const data = load();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  const filteredLessons = data.lessons.filter((lesson) => {
    const lessonDate = new Date(lesson.timestamp);
    return lessonDate >= cutoffDate;
  });

  const filteredPerformance = data.performance.filter((record) => {
    const recordDate = new Date(record.recordedAt);
    return recordDate >= cutoffDate;
  });

  data.lessons = filteredLessons;
  data.performance = filteredPerformance;

  save(data);
  logger.info(`Cleared lessons older than ${daysOld} days`);
}
