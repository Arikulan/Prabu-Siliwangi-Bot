/**
 * Meteora Agent Logger
 * Centralized logging utility with different log levels
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
}

export interface LoggerConfig {
  level: LogLevel;
  prefix?: string;
  timestamp?: boolean;
  colors?: boolean;
}

class Logger {
  private config: LoggerConfig;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: config.level ?? LogLevel.INFO,
      prefix: config.prefix ?? "[Meteora Agent]",
      timestamp: config.timestamp ?? true,
      colors: config.colors ?? true,
    };
  }

  private getTimestamp(): string {
    if (!this.config.timestamp) return "";
    const now = new Date();
    return `[${now.toISOString()}]`;
  }

  private formatMessage(level: string, message: string, ...args: any[]): string {
    const timestamp = this.getTimestamp();
    const prefix = this.config.prefix;
    const formattedArgs = args.length > 0 ? " " + args.map(arg =>
      typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg)
    ).join(" ") : "";

    return `${timestamp} ${prefix} [${level}] ${message}${formattedArgs}`;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.level;
  }

  debug(message: string, ...args: any[]): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return;
    console.debug(this.formatMessage("DEBUG", message, ...args));
  }

  info(message: string, ...args: any[]): void {
    if (!this.shouldLog(LogLevel.INFO)) return;
    console.info(this.formatMessage("INFO", message, ...args));
  }

  warn(message: string, ...args: any[]): void {
    if (!this.shouldLog(LogLevel.WARN)) return;
    console.warn(this.formatMessage("WARN", message, ...args));
  }

  error(message: string, ...args: any[]): void {
    if (!this.shouldLog(LogLevel.ERROR)) return;
    console.error(this.formatMessage("ERROR", message, ...args));
  }

  success(message: string, ...args: any[]): void {
    if (!this.shouldLog(LogLevel.INFO)) return;
    console.log(this.formatMessage("SUCCESS", message, ...args));
  }

  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  setPrefix(prefix: string): void {
    this.config.prefix = prefix;
  }
}

// Default logger instance
export const logger = new Logger({
  level: process.env.LOG_LEVEL
    ? parseInt(process.env.LOG_LEVEL)
    : LogLevel.INFO,
  prefix: "[Meteora Agent]",
  timestamp: true,
  colors: true,
});

// Export Logger class for custom instances
export { Logger };

// Convenience exports
export const log = logger.info.bind(logger);
export const debug = logger.debug.bind(logger);
export const warn = logger.warn.bind(logger);
export const error = logger.error.bind(logger);
export const success = logger.success.bind(logger);
