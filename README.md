# Prabu-Siliwangi Bot

> **Hybrid Modular Solana Trading Platform** - A comprehensive Telegram-based trading bot with AI-powered pool screening, automated execution, and advanced risk management.

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Private-red)](#license)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)](#status)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Usage](#usage)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

Prabu-Siliwangi is a production-ready Solana trading platform that combines:

- **🤖 AI-Powered Screening** - Intelligent pool analysis using OpenRouter
- **⚡ Automated Trading** - Auto-execute with advanced risk management
- **💰 Multiple Strategies** - DCA, Copy Trading, Backtesting, Time-Exit
- **📊 Real-time Monitoring** - Telegram bot control center with live updates
- **🔐 Secure Architecture** - Modular design with encrypted key management
- **📈 Advanced Analytics** - PnL visualization, wallet intelligence, risk calculation

### Key Highlights

✅ **Monorepo Architecture** - Modular packages with npm workspaces  
✅ **Type-Safe** - Full TypeScript with strict mode  
✅ **Production Ready** - Tested and battle-hardened  
✅ **Extensible** - Easy to add new features and strategies  
✅ **Well Documented** - Comprehensive guides and API docs  
✅ **Community Friendly** - Open for contributions  

## ✨ Features

### 🤖 AI Pool Screening
- Intelligent pool analysis powered by OpenRouter
- Organic score calculation based on multiple factors
- Configurable filters (TVL, volume, holders, bundlers)
- Real-time pool discovery from Helius API
- Auto-execute based on score threshold

### ⚡ Auto Execute
- Automatic buy/sell based on AI screening results
- Dynamic position sizing (% of capital)
- Trailing Take Profit (TTP) with callback percentage
- Trailing Stop Loss (TSL) with offset percentage
- Max concurrent positions limit
- Paper mode for safe testing

### 💰 Dollar Cost Averaging (DCA)
- Split positions into multiple legs
- Configurable leg count and amount
- Adjustable interval between legs
- Price movement protection
- Automatic leg execution

### ⏰ Time-Based Exit
- Auto-close positions after X hours
- Warning notifications before expiry
- Configurable time limits per position
- Automatic profit/loss realization

### 📊 Risk Management
- Position sizing based on risk tolerance
- Kelly Criterion calculation
- Fixed and trailing stop loss
- Fixed and trailing take profit
- Max drawdown tracking
- Capital preservation rules

### 💧 Liquidity Analysis
- Pre-trade liquidity checking
- Slippage estimation
- In-range liquidity analysis
- Pool health monitoring
- Minimum liquidity requirements

### 💼 Copy Trading
- Subscribe to target wallets
- Real-time position tracking
- Automatic trade replication
- Trade history and analytics
- Performance metrics

### 🧪 Backtesting
- Historical data analysis
- Multiple strategy comparison
- Equity curve tracking
- Win rate calculation
- Risk-adjusted returns

### 💾 Persistence
- JSON-based storage
- Trade history tracking
- Position snapshots
- Configuration backup
- Auto-save intervals

### 🔔 Notifications
- Telegram alerts for trades
- Health status updates
- Position alerts
- Error notifications
- Daily/weekly reports

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Telegram Bot (UI)                        │
│              Button-based Menu Interface                    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              Application Orchestrator                       │
│         (AppOrchestrator - Main Coordinator)               │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──┐  ┌──────▼──┐  ┌─────▼──────┐
│  Workers │  │ Modules │  │ Integrations
│          │  │         │  │
│ • Screen │  │ • Auto  │  │ • Helius
│ • Manage │  │ • DCA   │  │ • OpenRouter
│ • Health │  │ • Copy  │  │ • Rust Engine
│ • Report │  │ • Risk  │  │ • Solana RPC
└──────────┘  └─────────┘  └─────────────┘
        │            │            │
        └────────────┼────────────┘
                     │
        ┌────────────▼────────────┐
        │   Solana Blockchain    │
        │  (Mainnet-Beta)        │
        └────────────────────────┘
```

### Project Structure

```
Prabu-Siliwangi-Bot/
│
├── 📁 apps/
│   └── prabu-siliwangi/              # Main Telegram Bot Application
│       ├── src/
│       │   ├── bot/                  # Telegram Gateway & UI
│       │   │   ├── telegram.ts       # Bot initialization & handlers
│       │   │   └── menus/            # Menu definitions
│       │   │
│       │   ├── jobs/                 # Scheduled Workers
│       │   │   ├── scheduler.ts      # Worker orchestration
│       │   │   └── workers/
│       │   │       ├── screeningWorker.ts
│       │   │       ├── managementWorker.ts
│       │   │       ├── healthWorker.ts
│       │   │       └── reportWorker.ts
│       │   │
│       │   ├── modules/              # Feature Modules
│       │   │   ├── auto-execute/     # Auto buy/sell logic
│       │   │   ├── backtest/         # Strategy backtesting
│       │   │   ├── copy-trade/       # Copy trading
│       │   │   ├── dca/              # Dollar cost averaging
│       │   │   ├── execution/        # Trade execution
│       │   │   ├── liquidity/        # Liquidity checking
│       │   │   ├── pool-discovery/   # Pool discovery
│       │   │   ├── price/            # Price feeds
│       │   │   ├── reports/          # Report generation
│       │   │   ├── risk/             # Risk calculation
│       │   │   ├── screening/        # AI screening
│       │   │   ├── time-exit/        # Time-based exit
│       │   │   └── wallet-intel/     # Wallet analysis
│       │   │
│       │   ├── app/                  # Business Logic
│       │   │   ├── orchestrator.ts   # Main coordinator
│       │   │   └── use-cases/        # Use case implementations
│       │   │
│       │   ├── config/               # Configuration
│       │   │   ├── envValidator.ts   # Environment validation
│       │   │   └── userConfig.ts     # User configuration
│       │   │
│       │   ├── state/                # State Management
│       │   │   ├── runtimeControls.ts
│       │   │   ├── walletIntelStore.ts
│       │   │   └── copyTradeStore.ts
│       │   │
│       │   ├── integrations/         # External Services
│       │   │   ├── rust-engine/      # Rust Copy Engine Client
│       │   │   └── ai/               # AI Provider Clients
│       │   │
│       │   └── utils/                # Utilities
│       │       ├── logger.ts         # Logging
│       │       └── helpers.ts        # Helper functions
│       │
│       └── tsconfig.json
│
├── 📁 packages/                      # Reusable Modules
│   ├── ai-router/                   # AI Provider Routing
│   │   └── src/
│   │       ├── index.ts
│   │       ├── openrouter.ts
│   │       └── types.ts
│   │
│   ├── meteora/                     # Meteora DLMM Integration
│   │   └── src/
│   │       ├── index.ts
│   │       ├── service.ts
│   │       └── types.ts
│   │
│   ├── pnl-renderer/                # PnL Visualization
│   │   └── src/
│   │       ├── index.ts
│   │       ├── renderer.ts
│   │       └── themes.ts
│   │
│   ├── shared-solana/               # Solana Utilities
│   │   └── src/
│   │       ├── index.ts
│   │       ├── rpc.ts
│   │       ├── wallet.ts
│   │       └── transaction.ts
│   │
│   ├── wallet-intel/                # Wallet Intelligence
│   │   └── src/
│   │       ├── index.ts
│   │       ├── service.ts
│   │       └── types.ts
│   │
│   └── shared-types/                # Shared TypeScript Types
│       └── src/
│           ├── index.ts
│           ├── trading.ts
│           ├── wallet.ts
│           └── config.ts
│
├── 📁 services/
│   └── rust-copy-engine/            # Rust Copy Trading Service
│       ├── src/
│       ├── Cargo.toml
│       └── README.md
│
├── 📁 scripts/                       # CLI Scripts
│   ├── smoke-paper-flow.ts
│   └── preflight-live.ts
│
├── 📄 .env.example                  # Environment Template
├── 📄 .gitignore                    # Git Ignore Rules
├── 📄 .gitattributes                # Git Attributes
├── 📄 package.json                  # Root Package
├── 📄 tsconfig.base.json            # TypeScript Config
├── 📄 README.md                     # This File
├── 📄 SETUP.md                      # Setup Guide
└── 📄 CONTRIBUTING.md               # Contributing Guide
```

## 🚀 Prerequisites

### System Requirements
- **Node.js**: 20.x or newer
- **npm**: 10.x or newer
- **Git**: For version control
- **RAM**: Minimum 2GB (4GB recommended)
- **Disk**: Minimum 500MB free space

### Accounts & API Keys Required
- **Telegram Bot Token** - From @BotFather
- **Solana Wallet** - With private key (Base58 format)
- **Helius API Key** - For Solana data
- **OpenRouter API Key** - For AI screening

### Optional
- **Rust** - For building Rust Copy Engine
- **Docker** - For containerized deployment

## ⚡ Quick Start

### 1️⃣ Clone Repository

```bash
git clone https://github.com/yourusername/Prabu-Siliwangi-Bot.git
cd Prabu-Siliwangi-Bot
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
# or
code .env
```

### 4️⃣ Build Project

```bash
npm run build
```

### 5️⃣ Run Bot

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start
```

### 6️⃣ Test in Telegram

1. Open Telegram and find your bot
2. Send `/start` command
3. You should see the main menu

## ⚙️ Configuration

### Environment Variables

Create `.env` file from `.env.example`:

```env
# Telegram Configuration
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here

# Solana Configuration
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_WALLET_ADDRESS=your_wallet_address
SOLANA_PRIVATE_KEY=your_private_key_base58

# API Keys
HELIUS_API_KEY=your_helius_key
OPENROUTER_API_KEY=your_openrouter_key

# Rust Copy Engine (Optional)
RUST_COPY_ENGINE_URL=http://localhost:8787
RUST_API_KEY=your_rust_api_key

# Encryption
ENCRYPTION_KEY=your_32_char_encryption_key

# Environment
NODE_ENV=development
LOG_LEVEL=info

# Feature Flags
ENABLE_PAPER_MODE=true
ENABLE_LIVE_TRADING=false
ENABLE_AUTO_EXECUTE=false
```

### User Configuration

Edit `user-config.example.json` and save as `user-config.json`:

```json
{
  "meteora": {
    "management": {
      "minSolToOpen": 0.1,
      "maxDeployAmount": 10,
      "outOfRangeWaitMinutes": 60
    },
    "screening": {
      "minTvl": 10000,
      "minVolume24h": 500,
      "minHolders": 500
    }
  },
  "risk": {
    "gasReserve": 0.5,
    "maxDrawdownPct": 20
  }
}
```

## 📖 Usage

### Telegram Commands

| Command | Description | Example |
|---------|-------------|---------|
| `/start` | Show main menu | `/start` |
| `/status` | System health check | `/status` |
| `/help` | Show help | `/help` |
| `/positions` | List open positions | `/positions` |
| `/portfolio` | Portfolio overview | `/portfolio` |
| `/report` | Daily P&L report | `/report` |

### Main Menu Options

**Trading**
- Manual Buy - Buy token manually
- Manual Sell - Sell token manually
- Trade Journal - View trade history

**Analysis**
- Portfolio Status - Current holdings
- PnL Status - Profit/loss tracking
- Wallet Intel - Analyze wallet

**Automation**
- Auto Execute - Toggle auto trading
- DCA Setup - Configure DCA
- Copy Trade - Setup copy trading

**Advanced**
- Backtest - Test strategies
- Screening - Run AI screening
- Settings - Configure bot

### Paper Mode (Safe Testing)

Enable paper mode to test without real money:

```env
ENABLE_PAPER_MODE=true
ENABLE_LIVE_TRADING=false
```

All trades will be simulated with no real transactions.

### Live Trading

⚠️ **WARNING**: Only enable after thorough testing!

```env
ENABLE_PAPER_MODE=false
ENABLE_LIVE_TRADING=true
```

## 🛠️ Development

### Build Commands

```bash
# Build all packages
npm run build

# Build specific package
npm run build -w @prabu/meteora

# Watch mode (auto-rebuild)
npm run dev

# Type checking
npm run typecheck

# Run tests
npm run test

# Clean build
rm -rf dist node_modules
npm install
npm run build
```

### Project Scripts

```bash
# Development
npm run dev                    # Start bot in dev mode
npm run dev -w @prabu/meteora # Dev specific package

# Building
npm run build                  # Build all packages
npm run typecheck              # Type check all packages

# Testing
npm run test                   # Run all tests
npm run test -- --watch       # Watch mode

# Utilities
npm cache clean --force        # Clean npm cache
npm install                    # Install dependencies
```

### Adding New Features

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Create Module** (if reusable)
   ```bash
   mkdir packages/my-feature
   cd packages/my-feature
   npm init -y
   ```

3. **Implement Feature**
   - Write TypeScript code
   - Add tests
   - Add documentation

4. **Submit Pull Request**
   - Follow CONTRIBUTING.md guidelines
   - Ensure all tests pass
   - Update documentation

## 🐛 Troubleshooting

### Bot doesn't respond

**Problem**: Telegram polling error 401 Unauthorized

**Solution**:
- Verify `TELEGRAM_BOT_TOKEN` is correct
- Check token hasn't expired
- Get new token from @BotFather

### RPC connection error

**Problem**: Cannot connect to Solana RPC

**Solution**:
- Check `SOLANA_RPC_URL` is correct
- Try different RPC endpoint:
  - `https://api.mainnet-beta.solana.com`
  - `https://solana-api.projectserum.com`
  - `https://rpc.ankr.com/solana`

### Private key error

**Problem**: Invalid private key format

**Solution**:
- Ensure private key is Base58 format
- Export from wallet as Base58
- Remove any quotes or extra spaces

### Build fails

**Problem**: TypeScript compilation errors

**Solution**:
```bash
# Clean and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Memory issues

**Problem**: Bot uses too much memory

**Solution**:
- Increase Node.js heap size:
  ```bash
  NODE_OPTIONS=--max-old-space-size=4096 npm run dev
  ```
- Reduce screening frequency
- Restart bot periodically

## 📚 Documentation

- **[SETUP.md](./SETUP.md)** - Detailed setup guide
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** - Developer guidelines
- **[.env.example](./.env.example)** - Environment template

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### Quick Contribution Steps

1. Fork the repository
2. Create feature branch: `git checkout -b feature/my-feature`
3. Make changes and commit: `git commit -m "feat: add my feature"`
4. Push to branch: `git push origin feature/my-feature`
5. Open Pull Request

## 📋 Roadmap

- [ ] Advanced backtesting engine
- [ ] Machine learning pool scoring
- [ ] Multi-wallet support
- [ ] Advanced charting
- [ ] Mobile app
- [ ] Community strategies
- [ ] API for third-party integrations

## 🔒 Security

### Best Practices

- ✅ Never commit `.env` file
- ✅ Use strong encryption keys
- ✅ Keep private keys secure
- ✅ Use paper mode for testing
- ✅ Start with small amounts
- ✅ Monitor bot activity regularly

### Reporting Security Issues

Please report security vulnerabilities to: [security@example.com](mailto:security@example.com)

Do not open public issues for security vulnerabilities.

## 📄 License

This project is **Private - All rights reserved**.

Unauthorized copying, modification, or distribution is prohibited.

## 🙏 Acknowledgments

- **Solana Foundation** - Blockchain infrastructure
- **Meteora** - DLMM protocol
- **Helius** - Solana data API
- **OpenRouter** - AI model routing
- **Telegram** - Bot platform

## 📞 Support

### Getting Help

1. Check [SETUP.md](./SETUP.md) for setup issues
2. Review [CONTRIBUTING.md](./CONTRIBUTING.md) for development
3. Check existing GitHub issues
4. Create new GitHub issue with details

### Community

- GitHub Issues - Bug reports and features
- GitHub Discussions - Questions and ideas
- Documentation - Guides and API docs

## 🚀 Status

**Current Version**: 0.1.0  
**Status**: Production Ready ✅  
**Last Updated**: April 2026  

---

**Made with ❤️ by the Prabu-Siliwangi Team**

**[⬆ Back to Top](#prabu-siliwangi-bot)**