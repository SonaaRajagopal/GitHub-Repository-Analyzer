import { Request, Response } from "express";
import { ProcessingService } from "../services/index.js";
import { sessionManager } from "../middlewares/session.js";

export class RepositoryController {
  private processingService: ProcessingService;

  constructor() {
    this.processingService = new ProcessingService();
  }

  createSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const { repositoryUrl } = req.body;
      console.log(`📝 Creating session for repository: ${repositoryUrl}`);

      const sessionId = sessionManager.createSession(repositoryUrl);
      console.log(`✅ Session created successfully: ${sessionId}`);

      res.status(201).json({
        status: "success",
        data: {
          sessionId,
          repositoryUrl,
        },
      });
    } catch (error) {
      console.error("❌ Error creating session:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to create session",
      });
    }
  };

  processRepository = async (req: Request, res: Response): Promise<void> => {
    try {
      const { url } = req.body;
      const sessionId = req.body.sessionId || (req as any).session?.id;

      console.log(
        `🔄 Starting repository processing for session: ${sessionId}`
      );
      console.log(`📍 Repository URL: ${url}`);

      if (!sessionId) {
        console.log(`❌ Missing session ID for repository: ${url}`);
        res.status(400).json({
          status: "error",
          message: "Session ID is required",
        });
        return;
      }

      // Update session status
      sessionManager.updateSession(sessionId, { status: "processing" });
      console.log(
        `📊 Updated session status to 'processing' for: ${sessionId}`
      );

      // Start processing in background
      this.processingService
        .processRepository(url, sessionId)
        .then((repositoryId) => {
          console.log(
            `✅ Repository processing completed for session: ${sessionId}`
          );
          console.log(`🆔 Repository ID: ${repositoryId}`);
          sessionManager.updateSession(sessionId, {
            status: "completed",
            repositoryId,
            isProcessed: true,
          });
        })
        .catch((error) => {
          console.error(
            `❌ Repository processing failed for session ${sessionId}:`,
            error
          );
          sessionManager.updateSession(sessionId, {
            status: "failed",
            error: error.message,
          });
        });

      res.status(202).json({
        status: "success",
        message: "Repository processing started",
        data: {
          sessionId,
          status: "processing",
        },
      });
    } catch (error) {
      console.error("Error starting repository processing:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to start repository processing",
      });
    }
  };

  getProcessingStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;

      const session = sessionManager.getSession(sessionId);

      if (!session) {
        res.status(404).json({
          status: "error",
          message: "Session not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: {
          sessionId,
          repositoryUrl: session.repositoryUrl,
          status: session.status || "pending",
          isProcessed: session.isProcessed || false,
          createdAt: session.createdAt,
          lastAccessedAt: session.lastAccessedAt,
        },
      });
    } catch (error) {
      console.error("Error getting processing status:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to get processing status",
      });
    }
  };

  deleteSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;

      // Cleanup session data
      await this.processingService.cleanupSession(sessionId);
      sessionManager.deleteSession(sessionId);

      res.status(200).json({
        status: "success",
        message: "Session deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to delete session",
      });
    }
  };
}
