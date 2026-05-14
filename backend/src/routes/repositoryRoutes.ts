import { Router } from "express";
import { RepositoryController } from "../controllers/index.js";
import {
  validate,
  repositorySchema,
  sessionSchema,
  processRepositorySchema,
} from "../middlewares/validation.js";
import { requireSession } from "../middlewares/session.js";
import { moderateRateLimiter } from "../middlewares/rateLimiter.js";

const router = Router();
const repositoryController = new RepositoryController();

// Create a new session
router.post(
  "/sessions",
  moderateRateLimiter,
  validate(sessionSchema),
  repositoryController.createSession
);

// Process a repository
router.post(
  "/process",
  moderateRateLimiter,
  validate(processRepositorySchema),
  repositoryController.processRepository
);

// Get processing status
router.get(
  "/sessions/:sessionId/status",
  repositoryController.getProcessingStatus
);

// Delete a session
router.delete(
  "/sessions/:sessionId",
  requireSession,
  repositoryController.deleteSession
);

export default router;
