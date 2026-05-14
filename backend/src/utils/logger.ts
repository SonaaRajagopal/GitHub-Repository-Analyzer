/**
 * Simple console logging utilities with consistent formatting
 */

export const log = {
  // Info messages with green checkmark
  info: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`✅ [${timestamp}] ${message}`, data ? data : "");
  },

  // Error messages with red X
  error: (message: string, error?: any) => {
    const timestamp = new Date().toISOString();
    console.error(`❌ [${timestamp}] ${message}`, error ? error : "");
  },

  // Warning messages with yellow warning
  warn: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.warn(`⚠️  [${timestamp}] ${message}`, data ? data : "");
  },

  // Debug messages with blue info
  debug: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    if (process.env.NODE_ENV === "development") {
      console.log(`🔍 [${timestamp}] ${message}`, data ? data : "");
    }
  },

  // Processing messages with gear
  processing: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`⚙️  [${timestamp}] ${message}`, data ? data : "");
  },

  // Success messages with party emoji
  success: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`🎉 [${timestamp}] ${message}`, data ? data : "");
  },

  // API request logging
  request: (method: string, url: string, ip?: string) => {
    const timestamp = new Date().toISOString();
    console.log(`🚀 [${timestamp}] ${method} ${url} ${ip ? `from ${ip}` : ""}`);
  },

  // API response logging
  response: (method: string, url: string, status: number, duration: number) => {
    const timestamp = new Date().toISOString();
    const emoji = status >= 400 ? "❌" : "✅";
    console.log(
      `${emoji} [${timestamp}] ${method} ${url} - ${status} (${duration}ms)`
    );
  },

  // Database operations
  database: (operation: string, collection?: string, details?: any) => {
    const timestamp = new Date().toISOString();
    console.log(
      `💾 [${timestamp}] Database: ${operation}${
        collection ? ` on ${collection}` : ""
      }`,
      details ? details : ""
    );
  },

  // AI operations
  ai: (operation: string, details?: any) => {
    const timestamp = new Date().toISOString();
    console.log(`🤖 [${timestamp}] AI: ${operation}`, details ? details : "");
  },

  // Security events
  security: (event: string, details?: any) => {
    const timestamp = new Date().toISOString();
    console.warn(
      `🛡️  [${timestamp}] Security: ${event}`,
      details ? details : ""
    );
  },

  // Performance logging
  performance: (operation: string, duration: number, details?: any) => {
    const timestamp = new Date().toISOString();
    const emoji = duration > 1000 ? "🐌" : "⚡";
    console.log(
      `${emoji} [${timestamp}] Performance: ${operation} took ${duration}ms`,
      details ? details : ""
    );
  },

  // Session operations
  session: (operation: string, sessionId: string, details?: any) => {
    const timestamp = new Date().toISOString();
    console.log(
      `🔑 [${timestamp}] Session ${operation}: ${sessionId}`,
      details ? details : ""
    );
  },

  // File operations
  file: (operation: string, path?: string, details?: any) => {
    const timestamp = new Date().toISOString();
    console.log(
      `📁 [${timestamp}] File ${operation}${path ? `: ${path}` : ""}`,
      details ? details : ""
    );
  },

  // Startup banner
  banner: (appName: string, version: string, port: number, env: string) => {
    console.log("");
    console.log("═══════════════════════════════════════");
    console.log(`🚀 ${appName} v${version}`);
    console.log("═══════════════════════════════════════");
    console.log(`📍 Port: ${port}`);
    console.log(`🌍 Environment: ${env}`);
    console.log(`🔗 API: http://localhost:${port}/api/v1`);
    console.log(`🏥 Health: http://localhost:${port}/api/v1/health`);
    console.log("═══════════════════════════════════════");
    console.log("");
  },
};

export default log;
