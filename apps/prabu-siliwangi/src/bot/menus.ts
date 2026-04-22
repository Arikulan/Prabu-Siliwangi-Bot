import TelegramBot from "node-telegram-bot-api";
import { AppConfig } from "../domain/types";

export type InlineKeyboardMarkup = TelegramBot.InlineKeyboardMarkup;
export type InlineKeyboardButton = TelegramBot.InlineKeyboardButton;

export const CALLBACKS = {
  // Main Navigation
  MAIN_MENU: "main_menu",
  STATUS_MENU: "status_menu",
  SETTINGS_MENU: "settings_menu",
  AI_MENU: "ai_menu",
  WALLET_MENU: "wallet_menu",
  COPYTRADE_MENU: "copytrade_menu",
  BACKTEST_MENU: "backtest_menu",
  PNL_MENU: "pnl_menu",
  HEALTH_MENU: "health_menu",
  REPORTS_MENU: "reports_menu",
  HELP_MENU: "help_menu",

  REFRESH_HOME: "refresh_home",
  REFRESH_STATUS: "refresh_status",
  REFRESH_HEALTH: "refresh_health",

  // ⚡ SWAP/SNIPER METHOD
  SWAP_SNIPER_MENU: "swap_sniper_menu",

  // Sniper Submenu
  SNIPER_MENU: "sniper_menu",
  SNIPER_QUICK: "sniper_quick",
  SNIPER_SETTINGS: "sniper_settings",
  SNIPER_HISTORY: "sniper_history",
  SNIPER_TARGETS: "sniper_targets",

  // Manual Swap Submenu
  MANUAL_SWAP_MENU: "manual_swap_menu",
  BUY_MANUAL: "buy_manual",
  SELL_MANUAL: "sell_manual",
  SWAP_PORTFOLIO: "swap_portfolio",

  // Auto Execute Submenu
  AUTO_EXECUTE_MENU: "auto_execute_menu",
  AUTO_EXECUTE_START: "auto_execute_start",
  AUTO_EXECUTE_STOP: "auto_execute_stop",
  AUTO_EXECUTE_STATUS: "auto_execute_status",
  AUTO_EXECUTE_CONFIG: "auto_execute_config",

  // DCA Submenu
  DCA_MENU: "dca_menu",
  DCA_ACTIVE: "dca_active",
  DCA_NEW: "dca_new",
  DCA_SETTINGS: "dca_settings",

  // Time Exit Submenu
  TIME_EXIT_MENU: "time_exit_menu",
  TIME_EXIT_ACTIVE: "time_exit_active",
  TIME_EXIT_SET: "time_exit_set",

  // 🌊 LIQUIDITY (LP) METHOD
  LP_MENU: "lp_menu",

  // LP Agent Submenu (Meridian)
  LP_AGENT_MENU: "lp_agent_menu",
  LP_AGENT_START: "lp_agent_start",
  LP_AGENT_PAUSE: "lp_agent_pause",
  LP_AGENT_STOP: "lp_agent_stop",
  LP_AGENT_STATUS: "lp_agent_status",

  // LP Positions Submenu
  LP_POSITIONS_MENU: "lp_positions_menu",
  LP_POSITIONS_ACTIVE: "lp_positions_active",
  LP_POSITIONS_PERFORMANCE: "lp_positions_performance",
  LP_POSITIONS_CLAIM_FEES: "lp_positions_claim_fees",
  LP_POSITIONS_DETAILS: "lp_positions_details",

  // LP Discovery Submenu
  LP_DISCOVERY_MENU: "lp_discovery_menu",
  LP_DISCOVERY_AI_SCREENING: "lp_discovery_ai_screening",
  LP_DISCOVERY_TRENDING: "lp_discovery_trending",
  LP_DISCOVERY_NEW: "lp_discovery_new",
  LP_DISCOVERY_SAVED: "lp_discovery_saved",

  // LP Configuration Submenu
  LP_CONFIG_MENU: "lp_config_menu",
  LP_CONFIG_THRESHOLDS: "lp_config_thresholds",
  LP_CONFIG_DEPLOY_AMOUNT: "lp_config_deploy_amount",
  LP_CONFIG_SCHEDULE: "lp_config_schedule",
  LP_CONFIG_AI_MODEL: "lp_config_ai_model",

  // LP Learning Submenu
  LP_LEARNING_MENU: "lp_learning_menu",
  LP_LEARNING_LESSONS: "lp_learning_lessons",
  LP_LEARNING_STATS: "lp_learning_stats",
  LP_LEARNING_EVOLVE: "lp_learning_evolve",

  // LP Manual Operations Submenu
  LP_MANUAL_MENU: "lp_manual_menu",
  LP_MANUAL_ADD: "lp_manual_add",
  LP_MANUAL_REMOVE: "lp_manual_remove",
  LP_MANUAL_PRESETS: "lp_manual_presets",

  // Legacy/Deprecated (keep for backward compatibility)
  TRADING_MENU: "trading_menu",
  PORTFOLIO: "portfolio",
  DEPOSIT: "deposit",
  WITHDRAW: "withdraw",
  METEORA_MENU: "meteora_menu",
  METEORA_SCREENING: "meteora_screening",
  METEORA_POSITIONS: "meteora_positions",
  METEORA_PRESETS: "meteora_presets",

  // Shared Features
  AI_STATUS: "ai_status",
  AI_SCREENING: "ai_screening",
  AI_MANAGEMENT: "ai_management",
  AI_GENERAL: "ai_general",

  TOGGLE_COPYTRADE: "toggle_copytrade",
  TOGGLE_MEV: "toggle_mev",
  TOGGLE_METEORA: "toggle_meteora",
  TOGGLE_WALLET_INTEL: "toggle_wallet_intel",
  TOGGLE_PNL: "toggle_pnl",

  WALLET_OVERVIEW: "wallet_overview",
  WALLET_INTEL: "wallet_intel",
  ALPHA_WALLETS: "alpha_wallets",

  COPYTRADE_STATUS: "copytrade_status",
  COPYTRADE_TARGETS: "copytrade_targets",
  COPYTRADE_POLICY: "copytrade_policy",

  BACKTEST_SINGLE: "bt_single",
  BACKTEST_COMPARE: "bt_compare",
  BACKTEST_PRESETS: "bt_presets",
  BACKTEST_CUSTOM: "bt_custom",
  BACKTEST_RUN_CONSERVATIVE: "bt_run:conservative",
  BACKTEST_RUN_BALANCED: "bt_run:balanced",
  BACKTEST_RUN_AGGRESSIVE: "bt_run:aggressive",
  BACKTEST_RUN_SNIPER: "bt_run:sniper",
  BACKTEST_RUN_DIAMOND_HANDS: "bt_run:diamond_hands",

  PNL_SUMMARY: "pnl_summary",
  PNL_CARD: "pnl_card",
  PNL_GIF: "pnl_gif",

  HEALTH_CHECK: "health_check",
  REPORT_DAILY: "report_daily",
  REPORT_WEEKLY: "report_weekly",

  HELP_OVERVIEW: "help_overview",
} as const;

export type CallbackKey = (typeof CALLBACKS)[keyof typeof CALLBACKS];

export interface HomeMenuContext {
  walletLabel?: string;
  balanceLabel?: string;
  copytradeEnabled?: boolean;
  lpEnabled?: boolean;
  walletIntelEnabled?: boolean;
  pnlEnabled?: boolean;
  sniperEnabled?: boolean;
  autoExecuteEnabled?: boolean;
}

function btn(text: string, callback_data: string): InlineKeyboardButton {
  return { text, callback_data };
}

function markup(
  inline_keyboard: InlineKeyboardButton[][],
): { reply_markup: InlineKeyboardMarkup } {
  return {
    reply_markup: {
      inline_keyboard,
    },
  };
}

function featureState(enabled: boolean | undefined): string {
  return enabled ? "✅" : "❌";
}

function boolFromConfig(value: boolean | undefined, fallback = false): boolean {
  if (value === undefined) {
    return fallback;
  }

  return value;
}

export function buildHomeMenu(
  config: AppConfig,
  context: HomeMenuContext = {},
): { reply_markup: InlineKeyboardMarkup } {
  const walletIntelEnabled = boolFromConfig(
    context.walletIntelEnabled,
    config.features.walletIntel,
  );
  const lpEnabled = boolFromConfig(
    context.lpEnabled,
    config.features.meteora,
  );
  const pnlEnabled = boolFromConfig(context.pnlEnabled, config.features.pnl);
  const copytradeEnabled = boolFromConfig(
    context.copytradeEnabled,
    config.features.copytrade || config.copytrade.enabled,
  );

  return markup([
    [btn("📊 Dashboard", CALLBACKS.STATUS_MENU)],
    [btn("⚡ Swap/Sniper", CALLBACKS.SWAP_SNIPER_MENU)],
    [btn(`🌊 Liquidity (LP) ${featureState(lpEnabled)}`, CALLBACKS.LP_MENU)],
    [btn("🤖 AI", CALLBACKS.AI_MENU)],
    [btn(`🏦 Wallet Intel ${featureState(walletIntelEnabled)}`, CALLBACKS.WALLET_MENU)],
    [btn(`🪞 Copytrade ${featureState(copytradeEnabled)}`, CALLBACKS.COPYTRADE_MENU)],
    [btn(`📈 PnL ${featureState(pnlEnabled)}`, CALLBACKS.PNL_MENU)],
    [btn("🧪 Backtest", CALLBACKS.BACKTEST_MENU)],
    [btn("⚙️ Settings", CALLBACKS.SETTINGS_MENU)],
    [
      btn("🩺 Health", CALLBACKS.HEALTH_MENU),
      btn("📄 Reports", CALLBACKS.REPORTS_MENU),
    ],
    [btn("❓ Help", CALLBACKS.HELP_MENU)],
  ]);
}

// ⚡ SWAP/SNIPER MENUS

export function buildSwapSniperMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🎯 Sniper", CALLBACKS.SNIPER_MENU)],
    [btn("💱 Manual Swap", CALLBACKS.MANUAL_SWAP_MENU)],
    [btn("🤖 Auto Execute", CALLBACKS.AUTO_EXECUTE_MENU)],
    [btn("💰 DCA", CALLBACKS.DCA_MENU)],
    [btn("⏰ Time Exit", CALLBACKS.TIME_EXIT_MENU)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildSniperMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🔫 Quick Snipe", CALLBACKS.SNIPER_QUICK)],
    [btn("⚙️ Sniper Settings", CALLBACKS.SNIPER_SETTINGS)],
    [btn("📋 Snipe History", CALLBACKS.SNIPER_HISTORY)],
    [btn("🎯 Target Tokens", CALLBACKS.SNIPER_TARGETS)],
    [btn("⬅️ Back", CALLBACKS.SWAP_SNIPER_MENU)],
  ]);
}

export function buildManualSwapMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📥 Buy Token", CALLBACKS.BUY_MANUAL)],
    [btn("📤 Sell Token", CALLBACKS.SELL_MANUAL)],
    [btn("💼 Swap Portfolio", CALLBACKS.SWAP_PORTFOLIO)],
    [btn("⬅️ Back", CALLBACKS.SWAP_SNIPER_MENU)],
  ]);
}

export function buildAutoExecuteMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [
      btn("▶️ Start", CALLBACKS.AUTO_EXECUTE_START),
      btn("⏸️ Stop", CALLBACKS.AUTO_EXECUTE_STOP),
    ],
    [btn("📊 Status", CALLBACKS.AUTO_EXECUTE_STATUS)],
    [btn("⚙️ Configuration", CALLBACKS.AUTO_EXECUTE_CONFIG)],
    [btn("⬅️ Back", CALLBACKS.SWAP_SNIPER_MENU)],
  ]);
}

export function buildDcaMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📈 Active DCA", CALLBACKS.DCA_ACTIVE)],
    [btn("➕ New DCA", CALLBACKS.DCA_NEW)],
    [btn("⚙️ DCA Settings", CALLBACKS.DCA_SETTINGS)],
    [btn("⬅️ Back", CALLBACKS.SWAP_SNIPER_MENU)],
  ]);
}

export function buildTimeExitMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📋 Active Exits", CALLBACKS.TIME_EXIT_ACTIVE)],
    [btn("➕ Set Time Exit", CALLBACKS.TIME_EXIT_SET)],
    [btn("⬅️ Back", CALLBACKS.SWAP_SNIPER_MENU)],
  ]);
}

// 🌊 LIQUIDITY (LP) MENUS

export function buildLiquidityMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🤖 Meteora Agent", CALLBACKS.LP_AGENT_MENU)],
    [btn("📊 LP Positions", CALLBACKS.LP_POSITIONS_MENU)],
    [btn("🔎 Pool Discovery", CALLBACKS.LP_DISCOVERY_MENU)],
    [btn("⚙️ Configuration", CALLBACKS.LP_CONFIG_MENU)],
    [btn("📚 Learning System", CALLBACKS.LP_LEARNING_MENU)],
    [btn("🔧 Manual Operations", CALLBACKS.LP_MANUAL_MENU)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildLpAgentMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [
      btn("▶️ Start", CALLBACKS.LP_AGENT_START),
      btn("⏸️ Pause", CALLBACKS.LP_AGENT_PAUSE),
    ],
    [btn("🛑 Stop Agent", CALLBACKS.LP_AGENT_STOP)],
    [btn("📊 Agent Status", CALLBACKS.LP_AGENT_STATUS)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

export function buildLpPositionsMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("💼 Active Positions", CALLBACKS.LP_POSITIONS_ACTIVE)],
    [btn("📈 Performance", CALLBACKS.LP_POSITIONS_PERFORMANCE)],
    [btn("💰 Claim Fees", CALLBACKS.LP_POSITIONS_CLAIM_FEES)],
    [btn("📊 Position Details", CALLBACKS.LP_POSITIONS_DETAILS)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

export function buildLpDiscoveryMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🤖 AI Screening", CALLBACKS.LP_DISCOVERY_AI_SCREENING)],
    [btn("🔥 Trending Pools", CALLBACKS.LP_DISCOVERY_TRENDING)],
    [btn("🆕 New Pools", CALLBACKS.LP_DISCOVERY_NEW)],
    [btn("⭐ Saved Pools", CALLBACKS.LP_DISCOVERY_SAVED)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

export function buildLpConfigMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🎯 Screening Thresholds", CALLBACKS.LP_CONFIG_THRESHOLDS)],
    [btn("💵 Deploy Amount", CALLBACKS.LP_CONFIG_DEPLOY_AMOUNT)],
    [btn("⏱️ Schedule", CALLBACKS.LP_CONFIG_SCHEDULE)],
    [btn("🧠 AI Model", CALLBACKS.LP_CONFIG_AI_MODEL)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

export function buildLpLearningMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📖 Lessons Learned", CALLBACKS.LP_LEARNING_LESSONS)],
    [btn("📊 Performance Stats", CALLBACKS.LP_LEARNING_STATS)],
    [btn("🔄 Evolve Thresholds", CALLBACKS.LP_LEARNING_EVOLVE)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

export function buildLpManualMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("➕ Add Liquidity", CALLBACKS.LP_MANUAL_ADD)],
    [btn("➖ Remove Liquidity", CALLBACKS.LP_MANUAL_REMOVE)],
    [btn("🧰 Presets", CALLBACKS.LP_MANUAL_PRESETS)],
    [btn("⬅️ Back", CALLBACKS.LP_MENU)],
  ]);
}

// LEGACY - Keep for backward compatibility
export function buildTradingMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📥 Buy Manual", CALLBACKS.BUY_MANUAL)],
    [btn("📤 Sell Manual", CALLBACKS.SELL_MANUAL)],
    [btn("💼 Portfolio", CALLBACKS.PORTFOLIO)],
    [
      btn("💰 Deposit", CALLBACKS.DEPOSIT),
      btn("🏧 Withdraw", CALLBACKS.WITHDRAW),
    ],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildStatusMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🔄 Refresh Status", CALLBACKS.REFRESH_STATUS)],
    [btn("💼 Trading", CALLBACKS.TRADING_MENU)],
    [btn("🤖 AI", CALLBACKS.AI_MENU)],
    [btn("🩺 Health", CALLBACKS.HEALTH_MENU)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildAiMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🤖 AI Status", CALLBACKS.AI_STATUS)],
    [btn("🧠 Screening Model", CALLBACKS.AI_SCREENING)],
    [btn("📈 Management Model", CALLBACKS.AI_MANAGEMENT)],
    [btn("💬 General Assistant", CALLBACKS.AI_GENERAL)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildWalletMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("👛 Wallet Overview", CALLBACKS.WALLET_OVERVIEW)],
    [btn("🕵️ Wallet Intelligence", CALLBACKS.WALLET_INTEL)],
    [btn("⭐ Alpha Wallets", CALLBACKS.ALPHA_WALLETS)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildMeteoraMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🔎 Pool Screening", CALLBACKS.METEORA_SCREENING)],
    [btn("📦 Active Positions", CALLBACKS.METEORA_POSITIONS)],
    [btn("🧰 Presets", CALLBACKS.METEORA_PRESETS)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildCopytradeMenu(
  enabled: boolean,
): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [
      btn(
        `${enabled ? "🛑 Disable" : "✅ Enable"} Copytrade`,
        CALLBACKS.TOGGLE_COPYTRADE,
      ),
    ],
    [btn("📡 Copytrade Status", CALLBACKS.COPYTRADE_STATUS)],
    [btn("🎯 Target Wallets", CALLBACKS.COPYTRADE_TARGETS)],
    [btn("📐 Policy", CALLBACKS.COPYTRADE_POLICY)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildPnlMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📈 PnL Summary", CALLBACKS.PNL_SUMMARY)],
    [btn("🖼️ PnL Card", CALLBACKS.PNL_CARD)],
    // TODO: Add GIF generator later
    // [btn("🎞️ PnL GIF", CALLBACKS.PNL_GIF)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildBacktestMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🎯 Single Strategy", CALLBACKS.BACKTEST_SINGLE)],
    [btn("⚖️ Compare All", CALLBACKS.BACKTEST_COMPARE)],
    [btn("👁️ View Presets", CALLBACKS.BACKTEST_PRESETS)],
    [btn("🔧 Custom Config", CALLBACKS.BACKTEST_CUSTOM)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildBacktestStrategyMenu(): {
  reply_markup: InlineKeyboardMarkup;
} {
  return markup([
    [btn("Conservative", CALLBACKS.BACKTEST_RUN_CONSERVATIVE)],
    [btn("Balanced", CALLBACKS.BACKTEST_RUN_BALANCED)],
    [btn("Aggressive", CALLBACKS.BACKTEST_RUN_AGGRESSIVE)],
    [btn("Sniper", CALLBACKS.BACKTEST_RUN_SNIPER)],
    [btn("Diamond Hands", CALLBACKS.BACKTEST_RUN_DIAMOND_HANDS)],
    [btn("⬅️ Back", CALLBACKS.BACKTEST_MENU)],
  ]);
}

export function buildSettingsMenu(
  config: AppConfig,
): { reply_markup: InlineKeyboardMarkup } {
  const copytradeEnabled = config.features.copytrade || config.copytrade.enabled;

  return markup([
    [btn("⚙️ Sniper Settings", CALLBACKS.SNIPER_SETTINGS)],
    [
      btn(
        `${copytradeEnabled ? "🛑" : "✅"} Toggle Copytrade`,
        CALLBACKS.TOGGLE_COPYTRADE,
      ),
    ],
    [btn("🔁 Toggle Meteora", CALLBACKS.TOGGLE_METEORA)],
    [btn("🕵️ Toggle Wallet Intel", CALLBACKS.TOGGLE_WALLET_INTEL)],
    [btn("📈 Toggle PnL", CALLBACKS.TOGGLE_PNL)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildHealthMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("🩺 Run Health Check", CALLBACKS.HEALTH_CHECK)],
    [btn("🔄 Refresh", CALLBACKS.REFRESH_HEALTH)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildReportsMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📄 Daily Report", CALLBACKS.REPORT_DAILY)],
    [btn("🗓️ Weekly Report", CALLBACKS.REPORT_WEEKLY)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function buildHelpMenu(): { reply_markup: InlineKeyboardMarkup } {
  return markup([
    [btn("📘 Button Guide", CALLBACKS.HELP_OVERVIEW)],
    [btn("⬅️ Back", CALLBACKS.MAIN_MENU)],
  ]);
}

export function getMenuByCallback(
  callback: string,
  config: AppConfig,
): { reply_markup: InlineKeyboardMarkup } | null {
  switch (callback) {
    case CALLBACKS.MAIN_MENU:
    case CALLBACKS.REFRESH_HOME:
      return buildHomeMenu(config);

    // Swap/Sniper Menus
    case CALLBACKS.SWAP_SNIPER_MENU:
      return buildSwapSniperMenu();
    case CALLBACKS.SNIPER_MENU:
      return buildSniperMenu();
    case CALLBACKS.MANUAL_SWAP_MENU:
      return buildManualSwapMenu();
    case CALLBACKS.AUTO_EXECUTE_MENU:
      return buildAutoExecuteMenu();
    case CALLBACKS.DCA_MENU:
      return buildDcaMenu();
    case CALLBACKS.TIME_EXIT_MENU:
      return buildTimeExitMenu();

    // Liquidity (LP) Menus
    case CALLBACKS.LP_MENU:
      return buildLiquidityMenu();
    case CALLBACKS.LP_AGENT_MENU:
      return buildLpAgentMenu();
    case CALLBACKS.LP_POSITIONS_MENU:
      return buildLpPositionsMenu();
    case CALLBACKS.LP_DISCOVERY_MENU:
      return buildLpDiscoveryMenu();
    case CALLBACKS.LP_CONFIG_MENU:
      return buildLpConfigMenu();
    case CALLBACKS.LP_LEARNING_MENU:
      return buildLpLearningMenu();
    case CALLBACKS.LP_MANUAL_MENU:
      return buildLpManualMenu();

    // Legacy/Backward Compatibility
    case CALLBACKS.TRADING_MENU:
      return buildTradingMenu();
    case CALLBACKS.METEORA_MENU:
      return buildMeteoraMenu();

    // Shared Menus
    case CALLBACKS.STATUS_MENU:
    case CALLBACKS.REFRESH_STATUS:
      return buildStatusMenu();
    case CALLBACKS.AI_MENU:
      return buildAiMenu();
    case CALLBACKS.WALLET_MENU:
      return buildWalletMenu();
    case CALLBACKS.COPYTRADE_MENU:
      return buildCopytradeMenu(config.features.copytrade || config.copytrade.enabled);
    case CALLBACKS.PNL_MENU:
      return buildPnlMenu();
    case CALLBACKS.BACKTEST_MENU:
      return buildBacktestMenu();
    case CALLBACKS.BACKTEST_SINGLE:
      return buildBacktestStrategyMenu();
    case CALLBACKS.SETTINGS_MENU:
      return buildSettingsMenu(config);
    case CALLBACKS.HEALTH_MENU:
    case CALLBACKS.REFRESH_HEALTH:
      return buildHealthMenu();
    case CALLBACKS.REPORTS_MENU:
      return buildReportsMenu();
    case CALLBACKS.HELP_MENU:
      return buildHelpMenu();
    default:
      return null;
  }
}
