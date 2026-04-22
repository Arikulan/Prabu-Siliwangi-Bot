# Setup Guide - Prabu-Siliwangi Bot

Complete step-by-step guide to setup and run Prabu-Siliwangi trading bot.

## Prerequisites

- **Node.js**: 20.x or newer
- **npm**: 10.x or newer
- **Git**: For cloning repository
- **Solana Wallet**: With SOL for gas fees
- **Telegram Account**: For bot control

## Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/Prabu-Siliwangi-Bot.git
cd Prabu-Siliwangi-Bot
```

## Step 2: Install Dependencies

```bash
npm install
```

This will install all dependencies for the monorepo including:
- Main app (`@prabu/prabu-siliwangi`)
- All packages (`@prabu/meteora`, `@prabu/ai-router`, etc.)

## Step 3: Get API Keys & Credentials

### 3.1 Telegram Bot Token

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow the prompts to create a new bot
4. Copy the bot token (format: `123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefgh`)
5. Send `/setcommands` to BotFather and set commands (optional)

### 3.2 Get Your Telegram Chat ID

1. Start your bot by sending `/start`
2. Open this URL in browser: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
3. Look for `"chat":{"id":123456789}` - that's your chat ID

### 3.3 Solana Wallet Setup

**Option A: Use Existing Wallet**
1. Export private key from Phantom/Solflare wallet
2. Make sure it's in Base58 format
3. Keep it safe!

**Option B: Create New Wallet**
```bash
# Using Solana CLI
solana-keygen new --outfile ~/.config/solana/id.json

# Get private key in Base58
solana config get
```

### 3.4 Helius API Key

1. Go to https://www.helius.dev
2. Sign up for free account
3. Create new API key
4. Copy the key

### 3.5 OpenRouter API Key (for AI)

1. Go to https://openrouter.ai
2. Sign up for account
3. Create API key
4. Copy the key

## Step 4: Configure Environment

1. Copy environment template:
```bash
cp .env.example .env
```

2. Edit `.env` file with your credentials:
```bash
# On Windows
notepad .env

# On macOS/Linux
nano .env
```

3. Fill in all required values:

```env
# Telegram
TELEGRAM_BOT_TOKEN=123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefgh
TELEGRAM_CHAT_ID=987654321

# Solana
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_WALLET_ADDRESS=YourSolanaWalletAddressHere
SOLANA_PRIVATE_KEY=YourPrivateKeyInBase58Format

# API Keys
HELIUS_API_KEY=your_helius_api_key
OPENROUTER_API_KEY=your_openrouter_api_key

# Rust Copy Engine (optional)
RUST_COPY_ENGINE_URL=http://localhost:8787
RUST_API_KEY=your_rust_api_key

# Encryption
ENCRYPTION_KEY=your_32_character_encryption_key

# Environment
NODE_ENV=development
LOG_LEVEL=info

# Feature Flags
ENABLE_PAPER_MODE=true
ENABLE_LIVE_TRADING=false
ENABLE_AUTO_EXECUTE=false
```

## Step 5: Build Project

```bash
npm run build
```

This will:
- Compile TypeScript to JavaScript
- Build all packages
- Generate type definitions

## Step 6: Run the Bot

### Development Mode (with hot reload)

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

## Step 7: Test the Bot

1. Open Telegram and find your bot
2. Send `/start` command
3. You should see the main menu with buttons
4. Try `/status` to check system health

## Troubleshooting

### Bot doesn't respond

**Problem**: Telegram polling error 401 Unauthorized

**Solution**: 
- Check `TELEGRAM_BOT_TOKEN` is correct
- Make sure token is not expired
- Get new token from BotFather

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
- Make sure private key is in Base58 format
- Export from wallet as Base58
- Don't include quotes or extra spaces

### Helius API error

**Problem**: 401 Unauthorized from Helius

**Solution**:
- Check `HELIUS_API_KEY` is correct
- Make sure API key is active
- Check rate limits

### OpenRouter API error

**Problem**: Cannot connect to OpenRouter

**Solution**:
- Check `OPENROUTER_API_KEY` is correct
- Make sure account has credits
- Check API key permissions

## Configuration Options

### Paper Mode (Safe Testing)

Enable paper trading to test without real money:

```env
ENABLE_PAPER_MODE=true
ENABLE_LIVE_TRADING=false
```

### Auto Execute

Enable automatic trading based on AI screening:

```env
ENABLE_AUTO_EXECUTE=true
```

### Logging

Change log level for debugging:

```env
LOG_LEVEL=debug  # More verbose
LOG_LEVEL=info   # Normal
LOG_LEVEL=warn   # Only warnings
LOG_LEVEL=error  # Only errors
```

## Advanced Setup

### Using Different RPC Endpoints

```env
SOLANA_RPC_URL=https://your-custom-rpc.com
```

### Custom Position Sizing

Edit `apps/prabu-siliwangi/src/config/userConfig.ts`:

```typescript
export const config = {
  meteora: {
    management: {
      minSolToOpen: 0.1,
      maxDeployAmount: 10,
      // ... other settings
    }
  }
}
```

### Running Rust Copy Engine

```bash
cd services/rust-copy-engine
cargo run --release
```

## Monitoring

### Check Bot Status

Send `/status` in Telegram to see:
- System health
- RPC connection status
- Active workers
- Open positions

### View Logs

```bash
# Real-time logs
npm run dev

# Or check log files
tail -f logs/app.log
```

### Monitor Workers

Workers run automatically:
- **Screening Worker**: Every 30 minutes
- **Management Worker**: Every 10 minutes
- **Health Worker**: Every 5 minutes
- **Report Worker**: Daily/Weekly

## Security Best Practices

1. **Never commit `.env` file**
   - Already in `.gitignore`
   - Keep private keys safe

2. **Use environment variables**
   - Don't hardcode secrets
   - Use `.env` file locally

3. **Rotate API keys regularly**
   - Change Helius API key monthly
   - Rotate OpenRouter key if exposed

4. **Use paper mode first**
   - Test all features in paper mode
   - Only enable live trading when confident

5. **Start with small amounts**
   - Test with 0.1 SOL first
   - Gradually increase position size

6. **Monitor actively**
   - Check bot status regularly
   - Review trade history
   - Watch for errors in logs

## Next Steps

1. **Read the README.md** for feature overview
2. **Explore Telegram commands** - try `/help`
3. **Test in paper mode** - enable `ENABLE_PAPER_MODE=true`
4. **Review configuration** - check `user-config.json`
5. **Start small** - test with minimal amounts
6. **Monitor logs** - watch for errors

## Support

For issues or questions:
1. Check logs: `npm run dev`
2. Review error messages
3. Check `.env` configuration
4. Verify API keys are valid
5. Test RPC connection

## Useful Commands

```bash
# Build project
npm run build

# Run in development
npm run dev

# Type checking
npm run typecheck

# Run tests
npm run test

# Clean cache
npm cache clean --force

# Rebuild dependencies
rm -rf node_modules package-lock.json
npm install
```

## File Structure After Setup

```
Prabu-Siliwangi-Bot/
├── .env                    # Your configuration (DO NOT COMMIT)
├── .env.example            # Template (commit this)
├── .gitignore              # Git ignore rules
├── package.json            # Root package
├── tsconfig.json           # TypeScript config
├── apps/
│   └── prabu-siliwangi/    # Main bot app
├── packages/               # Reusable modules
├── services/               # External services
├── scripts/                # CLI scripts
└── node_modules/           # Dependencies
```

## Deployment

### Local Deployment

```bash
npm run build
npm start
```

### Docker Deployment

```bash
docker build -t prabu-siliwangi .
docker run -e TELEGRAM_BOT_TOKEN=xxx prabu-siliwangi
```

### Cloud Deployment (Heroku, Railway, etc.)

1. Set environment variables in cloud platform
2. Push code to GitHub
3. Connect repository to deployment platform
4. Deploy!

## Performance Tips

1. **Use faster RPC**
   - Paid RPC endpoints are faster
   - Consider Helius, Alchemy, or QuickNode

2. **Optimize screening**
   - Increase screening interval if CPU high
   - Reduce pool discovery frequency

3. **Monitor memory**
   - Check memory usage: `npm run dev`
   - Restart if memory grows too much

4. **Use paper mode for testing**
   - Faster than live trading
   - No gas fees

## Maintenance

### Regular Tasks

- [ ] Check logs daily
- [ ] Review trade history weekly
- [ ] Rotate API keys monthly
- [ ] Update dependencies quarterly
- [ ] Backup configuration files

### Update Bot

```bash
git pull origin main
npm install
npm run build
npm run dev
```

---

**Happy trading! 🚀**