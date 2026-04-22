# @prabu/meteora-agent

Autonomous Meteora DLMM liquidity management agent powered by AI. This package provides intelligent, self-learning LP management for Solana's Meteora protocol.

## Features

### 🤖 Autonomous Agent
- **ReAct Agent Loop** - LLM-powered decision making with reasoning and action cycles
- **Screening Agent** - Discovers and evaluates high-quality DLMM pools
- **Management Agent** - Monitors and manages active LP positions
- **Independent Scheduling** - Screening (30min) and Management (10min) run on separate cron schedules

### 🧠 Learning System
- **Performance Tracking** - Learns from every position opened and closed
- **Signal Weighting** - Darwinian evolution of signal importance based on outcomes
- **Threshold Evolution** - Automatically adjusts screening thresholds based on performance
- **Lesson Storage** - Structured lessons from successful and failed positions

### 📊 Smart Screening
- **Multi-factor Analysis** - TVL, volume, organic score, holder count, market cap
- **Risk Assessment** - Bundle detection, bot holder analysis, supply concentration
- **Launchpad Filtering** - Allow/block lists for token launchpads
- **PvP Detection** - Avoids competing pools with same symbol
- **Age Filtering** - Min/max token age requirements
- **ATH Filtering** - Deploy only when price is below ATH by X%

### 💼 Position Management
- **Out-of-Range Detection** - Monitors bin position and closes when OOR
- **Trailing Take Profit** - Locks in gains while letting winners run
- **Stop Loss** - Emergency exit on significant price drops
- **Fee Claiming** - Automatic fee collection when threshold met
- **Cooldown System** - Prevents repeated deployments to same pool/token
- **PnL Tracking** - Real-time position performance monitoring

### 🎯 Strategy Support
- **Bid-Ask Strategy** - Concentrated liquidity around active bin
- **Spot Strategy** - Balanced liquidity distribution
- **Curve Strategy** - Custom curve-based distribution
- **Configurable Bins** - Adjust bin count and distribution

## Installation

```bash
# Within the Prabu Siliwangi monorepo
npm install

# Or install as standalone package
npm install @prabu/meteora-agent
```

## Quick Start

```typescript
import { 
  initialize, 
  config, 
  logger 
} from '@prabu/meteora-agent';

// Initialize the agent
initialize();

// Access configuration
console.log('Max positions:', config.risk.maxPositions);
console.log('Deploy amount:', config.management.deployAmountSol);

// Use logger
logger.info('Agent started');
logger.debug('Configuration:', config);
```

## Configuration

Configuration is loaded from `user-config.json` in the project root. All settings are optional with sensible defaults.

### Risk Limits

```json
{
  "maxPositions": 3,
  "maxDeployAmount": 50
}
```

### Screening Thresholds

```json
{
  "minFeeActiveTvlRatio": 0.05,
  "minTvl": 10000,
  "maxTvl": 150000,
  "minVolume": 500,
  "minOrganic": 60,
  "minQuoteOrganic": 60,
  "minHolders": 500,
  "minMcap": 150000,
  "maxMcap": 10000000,
  "minBinStep": 80,
  "maxBinStep": 125,
  "timeframe": "5m",
  "category": "trending",
  "minTokenFeesSol": 30,
  "useDiscordSignals": false,
  "discordSignalMode": "merge",
  "avoidPvpSymbols": true,
  "blockPvpSymbols": false,
  "maxBundlePct": 30,
  "maxBotHoldersPct": 30,
  "maxTop10Pct": 60,
  "allowedLaunchpads": [],
  "blockedLaunchpads": ["pump.fun"],
  "minTokenAgeHours": null,
  "maxTokenAgeHours": null,
  "athFilterPct": null
}
```

### Position Management

```json
{
  "minClaimAmount": 5,
  "autoSwapAfterClaim": false,
  "outOfRangeBinsToClose": 10,
  "outOfRangeWaitMinutes": 30,
  "oorCooldownTriggerCount": 3,
  "oorCooldownHours": 12,
  "repeatDeployCooldownEnabled": true,
  "repeatDeployCooldownTriggerCount": 3,
  "repeatDeployCooldownHours": 12,
  "repeatDeployCooldownScope": "token",
  "repeatDeployCooldownMinFeeEarnedPct": 0,
  "minVolumeToRebalance": 1000,
  "stopLossPct": -50,
  "takeProfitPct": 5,
  "minFeePerTvl24h": 7,
  "minAgeBeforeYieldCheck": 60,
  "minSolToOpen": 0.55,
  "deployAmountSol": 0.5,
  "gasReserve": 0.2,
  "positionSizePct": 0.35,
  "trailingTakeProfit": true,
  "trailingTriggerPct": 3,
  "trailingDropPct": 1.5,
  "pnlSanityMaxDiffPct": 5,
  "solMode": false
}
```

### Strategy

```json
{
  "strategy": "bid_ask",
  "binsBelow": 69
}
```

### Scheduling

```json
{
  "managementIntervalMin": 10,
  "screeningIntervalMin": 30,
  "healthCheckIntervalMin": 60
}
```

### LLM Settings

```json
{
  "temperature": 0.373,
  "maxTokens": 4096,
  "maxSteps": 20,
  "managementModel": "openrouter/healer-alpha",
  "screeningModel": "openrouter/hunter-alpha",
  "generalModel": "openrouter/healer-alpha"
}
```

### Darwinian Signal Weighting

```json
{
  "darwinEnabled": true,
  "darwinWindowDays": 60,
  "darwinRecalcEvery": 5,
  "darwinBoost": 1.05,
  "darwinDecay": 0.95,
  "darwinFloor": 0.3,
  "darwinCeiling": 2.5,
  "darwinMinSamples": 10
}
```

## API Reference

### Configuration

#### `config: AgentConfig`
Global configuration object loaded from `user-config.json`.

#### `computeDeployAmount(walletSol: number, config: AgentConfig): number`
Compute optimal deploy amount based on wallet balance and configuration.

```typescript
const deployAmount = computeDeployAmount(5.0, config);
// Returns: 1.33 SOL (with default settings)
```

#### `reloadScreeningThresholds(config: AgentConfig): void`
Reload screening thresholds from `user-config.json` without restart.

```typescript
reloadScreeningThresholds(config);
logger.info('Thresholds reloaded');
```

#### `saveConfig(updates: Partial<Record<string, any>>): void`
Save configuration updates to `user-config.json`.

```typescript
saveConfig({
  minTvl: 15000,
  maxPositions: 5
});
```

### Logger

#### `logger: Logger`
Global logger instance with methods:
- `logger.debug(message, ...args)` - Debug level logs
- `logger.info(message, ...args)` - Info level logs
- `logger.warn(message, ...args)` - Warning level logs
- `logger.error(message, ...args)` - Error level logs
- `logger.success(message, ...args)` - Success level logs

```typescript
import { logger, LogLevel } from '@prabu/meteora-agent';

logger.setLevel(LogLevel.DEBUG);
logger.debug('Detailed debug info');
logger.info('General information');
logger.warn('Warning message');
logger.error('Error occurred');
logger.success('Operation successful');
```

### Types

All TypeScript types are exported for use in your application:

```typescript
import type {
  AgentConfig,
  PoolCandidate,
  Position,
  PositionPnL,
  AgentDecision,
  Lesson,
  SignalWeight
} from '@prabu/meteora-agent';
```

## Integration with Prabu Siliwangi

This package is designed to integrate seamlessly with the Prabu Siliwangi bot:

```typescript
// In apps/prabu-siliwangi/src/modules/lp-agent/agent.ts
import { 
  config, 
  logger,
  computeDeployAmount 
} from '@prabu/meteora-agent';

// Use in Telegram bot handlers
async function handleLpAgentStart(chatId: number) {
  logger.info('Starting LP agent for chat:', chatId);
  
  const walletBalance = await getWalletBalance();
  const deployAmount = computeDeployAmount(walletBalance, config);
  
  await bot.sendMessage(chatId, 
    `🤖 LP Agent Started\n` +
    `💰 Wallet: ${walletBalance} SOL\n` +
    `📊 Deploy Amount: ${deployAmount} SOL\n` +
    `🎯 Max Positions: ${config.risk.maxPositions}`
  );
}
```

## Architecture

```
@prabu/meteora-agent/
├── src/
│   ├── agent/              # Agent logic (screening, management)
│   ├── tools/              # DLMM operations, screening, wallet
│   ├── learning/           # Learning system, signal weights
│   ├── state/              # Agent state, pool memory
│   ├── config/             # Configuration management
│   ├── utils/              # Logger, helpers
│   └── types.ts            # TypeScript definitions
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Build

```bash
npm run build
```

### Watch Mode

```bash
npm run dev
```

### Type Check

```bash
npm run typecheck
```

### Clean

```bash
npm run clean
```

## Environment Variables

The package respects the following environment variables:

- `RPC_URL` - Solana RPC endpoint
- `WALLET_PRIVATE_KEY` - Wallet private key (base58)
- `LLM_MODEL` - Default LLM model
- `LLM_BASE_URL` - LLM API base URL
- `LLM_API_KEY` - LLM API key
- `DRY_RUN` - Enable dry run mode (no real transactions)
- `LOG_LEVEL` - Logging level (0=DEBUG, 1=INFO, 2=WARN, 3=ERROR)
- `JUPITER_API_KEY` - Jupiter API key
- `HIVEMIND_API_KEY` - HiveMind API key

## Dependencies

### Required
- `@meteora-ag/dlmm` - Meteora DLMM SDK
- `@solana/web3.js` - Solana web3 library
- `bn.js` - Big number library
- `bs58` - Base58 encoding
- `node-cron` - Cron job scheduler
- `jsonrepair` - JSON repair utility

### Workspace Dependencies
- `@prabu/ai-router` - AI provider routing
- `@prabu/shared-solana` - Solana utilities
- `@prabu/shared-types` - Shared types

## Credits

Based on [Meridian](https://github.com/agentmeridian/meridian) - Autonomous Meteora DLMM agent.

Adapted and integrated into Prabu Siliwangi platform with TypeScript, enhanced types, and modular architecture.

## License

MIT

## Support

For issues, questions, or contributions:
- Check the [main Prabu Siliwangi documentation](../../README.md)
- Review the [menu structure documentation](../../docs/MENU_STRUCTURE.md)
- Contact the development team

---

**Part of the Prabu Siliwangi Platform**