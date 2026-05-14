import { Router } from "express";
import repositoryRoutes from "./repositoryRoutes.js";
import queryRoutes from "./queryRoutes.js";

const router = Router();

// Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "RepoQuery API is running",
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
router.use("/repositories", repositoryRoutes);
router.use("/query", queryRoutes);

export default router;
