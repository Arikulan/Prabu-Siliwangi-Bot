/**
 * LP Screening Worker
 * Autonomous pool discovery and screening
 */

import {
  logger,
  config,
  isAgentRunning,
  isAgentPaused,
  getTopCandidates,
  deployLiquidity,
  getOpenPositions,
  setLastScreening,
  getWalletBalances,
  type PoolCandidate,
} from "@prabu/meteora-agent";

export async function runLpScreening(): Promise<void> {
  try {
    // Check if agent is running
    if (!isAgentRunning() || isAgentPaused()) {
      logger.debug("LP screening skipped - agent not active");
      return;
    }

    logger.info("🔍 Starting LP screening cycle...");

    // Check position limits
    const openPositions = getOpenPositions();
    if (openPositions.length >= config.risk.maxPositions) {
      logger.info(
        `Max positions reached (${openPositions.length}/${config.risk.maxPositions})`
      );
      return;
    }

    // Check wallet balance
    const balances = await getWalletBalances();
    if (balances.error) {
      logger.error(`Failed to get wallet balance: ${balances.error}`);
      return;
    }

    if (balances.sol < config.management.minSolToOpen) {
      logger.warn(
        `Insufficient SOL balance: ${balances.sol.toFixed(4)} (min: ${config.management.minSolToOpen})`
      );
      return;
    }

    // Get top candidates
    logger.info("Discovering pool candidates...");
    const candidates = await getTopCandidates({ limit: 10 });

    if (candidates.length === 0) {
      logger.info("No pool candidates found matching criteria");
      setLastScreening(new Date());
      return;
    }

    logger.info(`Found ${candidates.length} pool candidates`);

    // Log top 3 candidates
    for (let i = 0; i < Math.min(3, candidates.length); i++) {
      const c = candidates[i];
      logger.info(
        `  ${i + 1}. ${c.tokenSymbol}: TVL $${c.tvl.toLocaleString()}, ` +
          `Fee/TVL ${c.feeActiveTvlRatio.toFixed(3)}, ` +
          `Organic ${c.organicScore.toFixed(0)}`
      );
    }

    // Deploy to best candidate
    const bestCandidate = candidates[0];
    logger.info(
      `🎯 Deploying to best candidate: ${bestCandidate.tokenSymbol} ` +
        `(Pool: ${bestCandidate.poolAddress.slice(0, 8)}...)`
    );

    const result = await deployLiquidity({
      poolAddress: bestCandidate.poolAddress,
    });

    if (result.success) {
      logger.success(
        `✅ Deployed ${result.amountDeployed} SOL to ${result.tokenSymbol}\n` +
          `   Position: ${result.positionKey?.slice(0, 8)}...\n` +
          `   Tx: ${result.txHash?.slice(0, 8)}...\n` +
          `   Bins: ${result.lowerBin} - ${result.upperBin} (Active: ${result.activeBin})`
      );
    } else {
      logger.error(
        `❌ Failed to deploy to ${bestCandidate.tokenSymbol}: ${result.error}`
      );
    }

    setLastScreening(new Date());
    logger.info("✅ LP screening cycle completed");
  } catch (error: any) {
    logger.error("LP screening failed:", error.message);
    logger.error(error.stack);
  }
}
