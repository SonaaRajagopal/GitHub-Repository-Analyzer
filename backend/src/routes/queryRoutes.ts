import { Router } from "express";
import { QueryController } from "../controllers/index.js";
import { validate, querySchema } from "../middlewares/validation.js";
import { requireSession } from "../middlewares/session.js";
import { defaultRateLimiter } from "../middlewares/rateLimiter.js";

const router = Router();
const queryController = new QueryController();

// Query a repository
router.post(
  "/",
  defaultRateLimiter,
  validate(querySchema),
  requireSession,
  queryController.queryRepository
);

// Get query history for a session
router.get(
  "/history/:sessionId",
  requireSession,
  queryController.getQueryHistory
);

export default router;
