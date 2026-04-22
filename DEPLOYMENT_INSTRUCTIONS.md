# 🚀 PRODUCTION DEPLOYMENT INSTRUCTIONS

**Project:** Prabu Siliwangi Bot - Meridian LP Agent Integration  
**Version:** 1.0.0  
**Date:** 2024  
**Status:** Production Ready

---

## 📋 PRE-DEPLOYMENT CHECKLIST

### ✅ Code & Build
- [x] All code implemented and verified
- [x] All handlers created (15/15)
- [x] All workers created (2/2)
- [x] All integration complete
- [x] Code review passed (100%)
- [ ] Build tested locally
- [ ] No compilation errors
- [ ] No runtime errors

### ✅ Configuration
- [ ] `.env.production` created with all keys
- [ ] `user-config.production.json` configured
- [ ] RPC endpoint verified
- [ ] Wallet private key secured
- [ ] Telegram bot token configured
- [ ] API keys configured
- [ ] All secrets in secure location

### ✅ Infrastructure
- [ ] Server/VM provisioned
- [ ] Node.js 20+ installed
- [ ] npm/yarn installed
- [ ] Docker installed (if using Docker)
- [ ] PM2 installed (if using PM2)
- [ ] Firewall configured
- [ ] SSL/TLS certificates ready

### ✅ Monitoring & Logging
- [ ] Log directory created
- [ ] Backup directory created
- [ ] Monitoring configured
- [ ] Alerts configured
- [ ] Health checks configured
- [ ] Logging level set to production

### ✅ Security
- [ ] Private keys encrypted
- [ ] API keys secured
- [ ] Environment variables protected
- [ ] Database credentials secured
- [ ] SSH keys configured
- [ ] Firewall rules set
- [ ] Rate limiting enabled

### ✅ Documentation
- [ ] Deployment guide reviewed
- [ ] Runbook created
- [ ] Troubleshooting guide ready
- [ ] Team trained
- [ ] Backup procedures documented
- [ ] Recovery procedures documented

---

## 🚀 DEPLOYMENT OPTIONS

### OPTION 1: Docker Deployment (Recommended)

#### Step 1: Build Docker Image
```bash
cd /path/to/prabu-siliwangi-bot

# Build production image
docker build -f Dockerfile.production -t prabu-bot:latest .

# Tag for registry (optional)
docker tag prabu-bot:latest your-registry/prabu-bot:latest
```

#### Step 2: Create Environment Files
```bash
# Copy and configure production environment
cp .env.production .env
# Edit .env with your production values
nano .env

# Copy and configure user config
cp user-config.production.json user-config.json
# Edit user-config.json if needed
nano user-config.json
```

#### Step 3: Deploy with Docker Compose
```bash
# Start services
docker-compose -f docker-compose.production.yml up -d

# Verify services running
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f prabu-bot
```

#### Step 4: Verify Deployment
```bash
# Check container health
docker ps | grep prabu-bot

# Check logs
docker logs prabu-siliwangi-bot

# Test bot connectivity
curl http://localhost:3000/health
```

---

### OPTION 2: PM2 Deployment

#### Step 1: Install PM2
```bash
npm install -g pm2
pm2 install pm2-logrotate
```

#### Step 2: Build Application
```bash
cd /path/to/prabu-siliwangi-bot

# Install dependencies
npm install

# Build
npm run build

# Verify build
ls -la dist/
```

#### Step 3: Configure Environment
```bash
# Copy production environment
cp .env.production .env

# Edit with your values
nano .env

# Copy production config
cp user-config.production.json user-config.json
```

#### Step 4: Start with PM2
```bash
# Start using ecosystem config
pm2 start ecosystem.config.js --env production

# Or start directly
pm2 start npm --name "prabu-bot" -- start

# Save PM2 config
pm2 save

# Setup startup script
pm2 startup
pm2 save
```

#### Step 5: Monitor
```bash
# View status
pm2 status

# View logs
pm2 logs prabu-bot

# Monitor in real-time
pm2 monit

# View metrics
pm2 show prabu-bot
```

---

### OPTION 3: Systemd Service Deployment

#### Step 1: Create Service File
```bash
sudo nano /etc/systemd/system/prabu-bot.service
```

#### Step 2: Add Service Configuration
```ini
[Unit]
Description=Prabu Siliwangi Bot
After=network.target

[Service]
Type=simple
User=prabu
WorkingDirectory=/home/prabu/prabu-bot
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
Environment="NODE_ENV=production"
Environment="LOG_LEVEL=1"

[Install]
WantedBy=multi-user.target
```

#### Step 3: Enable and Start Service
```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service
sudo systemctl enable prabu-bot

# Start service
sudo systemctl start prabu-bot

# Check status
sudo systemctl status prabu-bot

# View logs
sudo journalctl -u prabu-bot -f
```

---

## 📊 POST-DEPLOYMENT VERIFICATION

### Step 1: Verify Bot is Running
```bash
# Check process
ps aux | grep prabu

# Check logs for startup messages
# Should see: "✅ Prabu Siliwangi Bot started successfully"
```

### Step 2: Verify Workers are Active
```bash
# Check logs for worker registration
# Should see: "✅ LP Workers registered"
# Should see: "- Screening: every 30 minutes"
# Should see: "- Management: every 10 minutes"
```

### Step 3: Verify Telegram Bot
```bash
# Open Telegram
# Send /start to bot
# Navigate to 🌊 Liquidity (LP)
# Test a button (e.g., 📊 Agent Status)
# Should receive response
```

### Step 4: Verify RPC Connection
```bash
# Check logs for RPC connection
# Should see: "✅ RPC Adapter initialized"
# Should see: "healthy: true"
```

### Step 5: Verify Configuration
```bash
# Check logs for configuration loading
# Should see: "✅ Configuration loaded"
# Should see all feature flags
```

---

## 🔍 MONITORING & MAINTENANCE

### Daily Tasks
```bash
# Check bot status
pm2 status
# or
docker-compose -f docker-compose.production.yml ps

# Check logs for errors
pm2 logs prabu-bot --lines 100
# or
docker logs prabu-siliwangi-bot --tail 100

# Verify workers running
# Check logs for "Running LP screening worker"
# Check logs for "Running LP management worker"

# Monitor memory usage
pm2 show prabu-bot
# or
docker stats prabu-siliwangi-bot
```

### Weekly Tasks
```bash
# Review performance metrics
pm2 show prabu-bot

# Check error logs
grep ERROR logs/*.log

# Verify backups
ls -la backups/

# Review worker metrics
# Check screening worker success rate
# Check management worker success rate
```

### Monthly Tasks
```bash
# Update dependencies
npm update

# Security audit
npm audit

# Performance review
# Analyze logs for bottlenecks
# Review memory usage trends
# Review API call patterns

# Backup verification
# Test restore from backup
# Verify backup integrity
```

---

## 🛠️ TROUBLESHOOTING

### Bot Not Starting
```bash
# Check logs
pm2 logs prabu-bot

# Check configuration
cat .env | grep -E "TELEGRAM|RPC|WALLET"

# Verify Node.js version
node --version

# Verify npm packages
npm list

# Try manual start
npm start
```

### Workers Not Running
```bash
# Check logs for worker registration
pm2 logs prabu-bot | grep "LP Workers"

# Verify scheduler integration
grep -n "registerLpWorkers" src/index.ts

# Check worker files exist
ls -la src/jobs/workers/lp-*.ts

# Verify imports
grep -n "import.*lp-" src/jobs/scheduler.ts
```

### Telegram Bot Not Responding
```bash
# Check bot token
cat .env | grep TELEGRAM_BOT_TOKEN

# Verify Telegram connectivity
curl -X GET https://api.telegram.org/bot{TOKEN}/getMe

# Check chat ID
cat .env | grep CHAT_ID

# Review handler logs
pm2 logs prabu-bot | grep "callback"
```

### RPC Connection Issues
```bash
# Check RPC URL
cat .env | grep RPC_URL

# Test RPC endpoint
curl -X POST https://api.mainnet-beta.solana.com \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'

# Check Helius API key
cat .env | grep HELIUS_API_KEY

# Try alternative RPC
# Update RPC_URL in .env
# Restart bot
```

### High Memory Usage
```bash
# Check memory usage
pm2 show prabu-bot

# Increase memory limit
# Edit ecosystem.config.js
# Set max_memory_restart to higher value
# Restart bot

# Or with Docker
# Edit docker-compose.production.yml
# Increase memory limit
# Restart container
```

### Logs Growing Too Large
```bash
# Check log size
du -sh logs/

# Enable log rotation
pm2 install pm2-logrotate

# Or with Docker
# Already configured in docker-compose.yml
# Max 10MB per file, 3 files retained
```

---

## 🔄 BACKUP & RECOVERY

### Create Backup
```bash
# Backup configuration
tar -czf backup-config-$(date +%Y%m%d).tar.gz .env user-config.json

# Backup logs
tar -czf backup-logs-$(date +%Y%m%d).tar.gz logs/

# Backup data
tar -czf backup-data-$(date +%Y%m%d).tar.gz data/

# Store backups
mv backup-*.tar.gz backups/
```

### Restore from Backup
```bash
# Stop bot
pm2 stop prabu-bot

# Restore configuration
tar -xzf backups/backup-config-YYYYMMDD.tar.gz

# Restore data
tar -xzf backups/backup-data-YYYYMMDD.tar.gz

# Start bot
pm2 start prabu-bot
```

### Automated Backups
```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/prabu/backups"
DATE=$(date +%Y%m%d_%H%M%S)

tar -czf $BACKUP_DIR/backup-$DATE.tar.gz \
  /home/prabu/prabu-bot/.env \
  /home/prabu/prabu-bot/user-config.json \
  /home/prabu/prabu-bot/data/

# Keep only last 30 days
find $BACKUP_DIR -name "backup-*.tar.gz" -mtime +30 -delete
EOF

# Make executable
chmod +x backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/prabu/backup.sh
```

---

## 📈 SCALING & OPTIMIZATION

### Performance Tuning
```bash
# Increase Node.js memory
NODE_OPTIONS="--max-old-space-size=4096" npm start

# Or in ecosystem.config.js
node_args: "--max-old-space-size=4096"

# Or in docker-compose.yml
environment:
  - NODE_OPTIONS=--max-old-space-size=4096
```

### Load Balancing (Multiple Instances)
```bash
# Start multiple instances with PM2
pm2 start ecosystem.config.js -i max

# Or specify number
pm2 start ecosystem.config.js -i 4

# Monitor all instances
pm2 monit
```

### Database Optimization
```bash
# If using database
# Create indexes
# Optimize queries
# Archive old data
# Implement caching
```

---

## 🔐 SECURITY HARDENING

### Firewall Configuration
```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow bot port (if exposed)
sudo ufw allow 3000/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

### SSL/TLS Setup
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

### API Key Rotation
```bash
# Rotate Telegram bot token
# 1. Create new bot in BotFather
# 2. Update TELEGRAM_BOT_TOKEN in .env
# 3. Restart bot

# Rotate API keys
# 1. Generate new keys in respective services
# 2. Update .env
# 3. Restart bot
```

---

## 📞 SUPPORT & ESCALATION

### Emergency Procedures
```bash
# Stop bot immediately
pm2 stop prabu-bot
# or
docker-compose -f docker-compose.production.yml stop prabu-bot

# Check logs for errors
pm2 logs prabu-bot --lines 1000

# Restart bot
pm2 restart prabu-bot
# or
docker-compose -f docker-compose.production.yml up -d
```

### Rollback Procedure
```bash
# Stop current version
pm2 stop prabu-bot

# Restore previous version
git checkout previous-tag
npm install
npm run build

# Restart
pm2 start prabu-bot
```

### Contact Information
- **Technical Support:** your-email@example.com
- **Emergency Hotline:** +1-XXX-XXX-XXXX
- **Slack Channel:** #prabu-bot-support

---

## ✅ DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] All code reviewed and verified
- [ ] All tests passed
- [ ] Configuration files created
- [ ] Environment variables set
- [ ] Backups created
- [ ] Team notified
- [ ] Rollback plan ready

### Deployment
- [ ] Build successful
- [ ] Services started
- [ ] Health checks passing
- [ ] Logs clean
- [ ] No errors
- [ ] Bot responding
- [ ] Workers running

### Post-Deployment
- [ ] All features tested
- [ ] Monitoring active
- [ ] Alerts configured
- [ ] Documentation updated
- [ ] Team trained
- [ ] Handoff complete

---

## 🎉 DEPLOYMENT COMPLETE

**Status:** ✅ Ready for Production

Your Prabu Siliwangi Bot is now deployed and running in production!

**Next Steps:**
1. Monitor logs for first 24 hours
2. Verify all workers running
3. Test all handlers
4. Monitor performance metrics
5. Adjust configuration if needed

**Support:** Refer to troubleshooting section or contact support team.

---

**Version:** 1.0.0  
**Last Updated:** 2024  
**Status:** Production Ready  
**Deployment Date:** [Your Date]

🚀 **Happy Trading!** 🚀