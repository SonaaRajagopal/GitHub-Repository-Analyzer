import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { CONFIG } from "./config/index.js";
import { corsMiddleware, loggerMiddleware } from "./middlewares/common.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import routes from "./routes/index.js";
import { sessionManager } from "./middlewares/session.js";
import { log } from "./utils/logger.js";

const app = express();

// Security middleware
app.use(helmet());
app.use(corsMiddleware);

// Logging middleware
if (CONFIG.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use(loggerMiddleware);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1", routes);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Cleanup expired sessions periodically
setInterval(() => {
  log.processing("Running session cleanup...");
  sessionManager.cleanupExpiredSessions();
  log.success("Session cleanup completed");
}, 60 * 60 * 1000); // Every hour

const PORT = Number(CONFIG.PORT);

app.listen(PORT, () => {
  log.banner("RepoQuery API", "1.0.0", PORT, CONFIG.NODE_ENV);
});
