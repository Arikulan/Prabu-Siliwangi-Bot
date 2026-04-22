/**
 * Screening Tools
 * Pool discovery, filtering, and candidate selection for LP deployment
 */

import { config } from "../config/agent-config.js";
import { logger } from "../utils/logger.js";
import type { PoolCandidate } from "../types.js";

// ─── API Endpoints ───────────────────────────────────────────────────────────

const POOL_DISCOVERY_BASE = "https://pool-discovery-api.datapi.meteora.ag";
const DATAPI_JUP = "https://datapi.jup.ag/v1";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DiscoverPoolsParams {
  page_size?: number;
}

export interface DiscoverPoolsResult {
  total: number;
  pools: PoolCandidate[];
}

export interface GetTopCandidatesParams {
  limit?: number;
}

// ─── Utility Functions ───────────────────────────────────────────────────────

function normalizeSymbol(symbol: string | undefined): string {
  return String(symbol || "").trim().toUpperCase();
}

function scoreCandidate(pool: PoolCandidate): number {
  const feeTvl = Number(pool.feeActiveTvlRatio || 0);
  const organic = Number(pool.organicScore || 0);
  const volume = Number(pool.volume24h || 0);
  const holders = Number(pool.holders || 0);
  return feeTvl * 1000 + organic * 10 + volume / 100 + holders / 100;
}

function round(value: number, decimals: number = 2): number {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

// ─── Pool Discovery ──────────────────────────────────────────────────────────

/**
 * Fetch pools from the Meteora Pool Discovery API.
 * Returns condensed data optimized for LLM consumption.
 */
export async function discoverPools(
  params: DiscoverPoolsParams = {}
): Promise<DiscoverPoolsResult> {
  const { page_size = 50 } = params;
  const s = config.screening;

  // Build filter string
  const filters = [
    "base_token_has_critical_warnings=false",
    "quote_token_has_critical_warnings=false",
    s.excludeHighSupplyConcentration ? "base_token_has_high_supply_concentration=false" : null,
    "base_token_has_high_single_ownership=false",
    "pool_type=dlmm",
    `base_token_market_cap>=${s.minMcap}`,
    `base_token_market_cap<=${s.maxMcap}`,
    `base_token_holders>=${s.minHolders}`,
    `volume>=${s.minVolume}`,
    `tvl>=${s.minTvl}`,
    s.maxTvl != null ? `tvl<=${s.maxTvl}` : null,
    `dlmm_bin_step>=${s.minBinStep}`,
    `dlmm_bin_step<=${s.maxBinStep}`,
    `fee_active_tvl_ratio>=${s.minFeeActiveTvlRatio}`,
    `base_token_organic_score>=${s.minOrganic}`,
    `quote_token_organic_score>=${s.minQuoteOrganic}`,
    s.minTokenAgeHours != null
      ? `base_token_created_at<=${Date.now() - s.minTokenAgeHours * 3_600_000}`
      : null,
    s.maxTokenAgeHours != null
      ? `base_token_created_at>=${Date.now() - s.maxTokenAgeHours * 3_600_000}`
      : null,
    Array.isArray(s.allowedLaunchpads) && s.allowedLaunchpads.length > 0
      ? `base_token_launchpad=[${s.allowedLaunchpads.join(",")}]`
      : null,
  ]
    .filter(Boolean)
    .join("&&");

  const url =
    `${POOL_DISCOVERY_BASE}/pools?` +
    `page_size=${page_size}` +
    `&filter_by=${encodeURIComponent(filters)}` +
    `&timeframe=${s.timeframe}` +
    `&category=${s.category}`;

  try {
    logger.debug(`Discovering pools: ${url}`);
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Pool Discovery API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    let rawPools = Array.isArray(data.data) ? data.data : [];

    // Convert to PoolCandidate format
    const pools: PoolCandidate[] = rawPools.map((p: any) => ({
      poolAddress: p.pool_address || p.address,
      tokenMint: p.base?.mint || p.token_x?.address,
      tokenSymbol: p.base?.symbol || p.token_x?.symbol || "Unknown",
      tokenName: p.base?.name || p.token_x?.name || "Unknown",
      tvl: Number(p.tvl || 0),
      volume24h: Number(p.volume_window || p.volume_24h || 0),
      feeActiveTvlRatio: Number(p.fee_active_tvl_ratio || 0),
      organicScore: Number(p.organic_score || p.base_token_organic_score || 0),
      quoteOrganicScore: Number(p.quote_token_organic_score || 0),
      holders: Number(p.holders || p.base_token_holders || 0),
      mcap: Number(p.base_token_market_cap || p.market_cap || 0),
      binStep: Number(p.dlmm_bin_step || p.bin_step || 0),
      activeBin: Number(p.active_bin || 0),
      price: Number(p.price || 0),
      priceChange24h: Number(p.price_change_24h || 0),
      tokenFeesSol: Number(p.base_token_fees_sol || 0),
      launchpad: p.base_token_launchpad || p.launchpad,
      tokenAge: p.base_token_age_hours,
    }));

    // Filter blocked launchpads
    const filteredPools = pools.filter((p) => {
      if (
        Array.isArray(s.blockedLaunchpads) &&
        s.blockedLaunchpads.length > 0 &&
        p.launchpad &&
        s.blockedLaunchpads.includes(p.launchpad)
      ) {
        logger.debug(`Filtered blocked launchpad: ${p.launchpad} for ${p.tokenSymbol}`);
        return false;
      }
      return true;
    });

    logger.info(`Discovered ${filteredPools.length} pools (${pools.length - filteredPools.length} filtered)`);

    return {
      total: data.total || filteredPools.length,
      pools: filteredPools,
    };
  } catch (error: any) {
    logger.error("Pool discovery failed:", error.message);
    return {
      total: 0,
      pools: [],
    };
  }
}

// ─── Get Top Candidates ──────────────────────────────────────────────────────

/**
 * Returns eligible pools for the agent to evaluate and pick from.
 * Hard filters applied in code, agent decides which to deploy into.
 */
export async function getTopCandidates(
  params: GetTopCandidatesParams = {}
): Promise<PoolCandidate[]> {
  const { limit = 10 } = params;

  try {
    const { pools } = await discoverPools({ page_size: 50 });

    if (pools.length === 0) {
      logger.warn("No pools discovered");
      return [];
    }

    // Sort by score and take top candidates
    const eligible = pools
      .sort((a, b) => scoreCandidate(b) - scoreCandidate(a))
      .slice(0, limit);

    logger.info(`Selected ${eligible.length} top candidates from ${pools.length} pools`);

    return eligible;
  } catch (error: any) {
    logger.error("Failed to get top candidates:", error.message);
    return [];
  }
}

// ─── Token Info ──────────────────────────────────────────────────────────────

/**
 * Search for token by symbol using Jupiter API
 */
export async function searchTokenBySymbol(symbol: string): Promise<any[]> {
  try {
    const url = `${DATAPI_JUP}/assets/search?query=${encodeURIComponent(symbol)}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Jupiter search API error: ${res.status}`);
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [data];
  } catch (error: any) {
    logger.error(`Failed to search token ${symbol}:`, error.message);
    return [];
  }
}

/**
 * Get token info by mint address
 */
export async function getTokenInfo(mint: string): Promise<any | null> {
  try {
    const url = `${DATAPI_JUP}/assets/search?query=${mint}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Jupiter token API error: ${res.status}`);
    }

    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
  } catch (error: any) {
    logger.error(`Failed to get token info for ${mint}:`, error.message);
    return null;
  }
}

// ─── Pool Validation ─────────────────────────────────────────────────────────

/**
 * Validate if pool meets minimum requirements
 */
export function validatePool(pool: PoolCandidate): { valid: boolean; reason?: string } {
  const s = config.screening;

  if (pool.tvl < s.minTvl) {
    return { valid: false, reason: `TVL ${pool.tvl} below minimum ${s.minTvl}` };
  }

  if (s.maxTvl && pool.tvl > s.maxTvl) {
    return { valid: false, reason: `TVL ${pool.tvl} above maximum ${s.maxTvl}` };
  }

  if (pool.volume24h < s.minVolume) {
    return { valid: false, reason: `Volume ${pool.volume24h} below minimum ${s.minVolume}` };
  }

  if (pool.organicScore < s.minOrganic) {
    return { valid: false, reason: `Organic score ${pool.organicScore} below minimum ${s.minOrganic}` };
  }

  if (pool.holders < s.minHolders) {
    return { valid: false, reason: `Holders ${pool.holders} below minimum ${s.minHolders}` };
  }

  if (pool.mcap < s.minMcap) {
    return { valid: false, reason: `Market cap ${pool.mcap} below minimum ${s.minMcap}` };
  }

  if (pool.mcap > s.maxMcap) {
    return { valid: false, reason: `Market cap ${pool.mcap} above maximum ${s.maxMcap}` };
  }

  if (pool.binStep < s.minBinStep) {
    return { valid: false, reason: `Bin step ${pool.binStep} below minimum ${s.minBinStep}` };
  }

  if (pool.binStep > s.maxBinStep) {
    return { valid: false, reason: `Bin step ${pool.binStep} above maximum ${s.maxBinStep}` };
  }

  if (pool.feeActiveTvlRatio < s.minFeeActiveTvlRatio) {
    return {
      valid: false,
      reason: `Fee/TVL ratio ${pool.feeActiveTvlRatio} below minimum ${s.minFeeActiveTvlRatio}`,
    };
  }

  return { valid: true };
}

/**
 * Filter pools by validation rules
 */
export function filterValidPools(pools: PoolCandidate[]): PoolCandidate[] {
  return pools.filter((pool) => {
    const validation = validatePool(pool);
    if (!validation.valid) {
      logger.debug(`Filtered pool ${pool.tokenSymbol}: ${validation.reason}`);
      return false;
    }
    return true;
  });
}

// ─── Export Utilities ────────────────────────────────────────────────────────

export { scoreCandidate, normalizeSymbol };
