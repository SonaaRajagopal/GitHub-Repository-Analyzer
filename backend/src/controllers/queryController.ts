import { Request, Response } from "express";
import { ProcessingService } from "../services/index.js";
import { log } from "../utils/logger.js";

export class QueryController {
  private processingService: ProcessingService;

  constructor() {
    this.processingService = new ProcessingService();
  }

  queryRepository = async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId, query, k } = req.body;
      const session = (req as any).session; // From session middleware

      log.info(`Received query: "${query}" for session: ${sessionId}`);

      // Since user is messaging, they're in repository context
      // Allow queries even if repository is still processing (they might ask about process status)

      const queryRequest = {
        question: query,
        repositoryId: session?.repositoryId || "",
        sessionId: sessionId || "general",
        options: {
          maxResults: k || 5,
        },
      };

      const response = await this.processingService.queryRepository(
        queryRequest
      );

      log.success("Query processed successfully");
      res.status(200).json({
        status: "success",
        data: response,
        sources: response.sources || [],
      });
    } catch (error: any) {
      log.error("Error querying repository:", error);
      let message = "Failed to query repository";
      if (error.message && error.message.includes("No relevant code found")) {
        message = error.message;
        res.status(404).json({ status: "error", message });
        return;
      }
      if (error.message && error.message.includes("processing")) {
        message = error.message;
        res.status(202).json({ status: "processing", message });
        return;
      }
      res.status(500).json({
        status: "error",
        message,
      });
    }
  };

  getQueryHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;

      // This would typically come from a database
      // For now, we'll return an empty array
      res.status(200).json({
        status: "success",
        data: {
          sessionId,
          queries: [], // Would fetch from database
        },
      });
    } catch (error) {
      log.error("Error getting query history:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to get query history",
      });
    }
  };
}
