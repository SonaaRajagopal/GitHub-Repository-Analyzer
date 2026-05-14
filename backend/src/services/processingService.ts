import { GeminiService } from "./geminiService.js";
import { QdrantService } from "./qdrantService.js";
import { GitHubService } from "./githubService.js";
import { DocumentChunk, QueryRequest, QueryResponse } from "../types/index.js";
import { log } from "../utils/logger.js";

export class ProcessingService {
  private geminiService: GeminiService;
  private qdrantService: QdrantService;
  private githubService: GitHubService;

  constructor() {
    this.geminiService = new GeminiService();
    this.qdrantService = new QdrantService();
    this.githubService = new GitHubService();
  }

  async processRepository(url: string, sessionId: string): Promise<string> {
    try {
      const repositoryId = `repo_${sessionId}_${Date.now()}`;

      console.log(
        `🚀 Starting repository processing for session: ${sessionId}`
      );
      console.log(`📦 Repository ID: ${repositoryId}`);

      // Clone repository
      console.log(`🔄 Cloning repository: ${url}`);
      const repoPath = await this.githubService.cloneRepository(url, sessionId);
      console.log(`✅ Repository cloned to: ${repoPath}`);

      // Process files and create chunks
      console.log(`🔄 Processing repository files...`);
      const chunks = await this.githubService.processRepository(
        repoPath,
        sessionId,
        repositoryId
      );
      console.log(`📊 Created ${chunks.length} chunks from repository`);

      // Generate embeddings for chunks
      console.log(`🧠 Generating embeddings for ${chunks.length} chunks...`);
      const chunksWithEmbeddings = await this.generateEmbeddings(chunks);
      console.log(`✅ Generated embeddings for all chunks`);

      // Store in vector database
      console.log(`💾 Storing chunks in vector database...`);
      await this.qdrantService.upsertDocuments(chunksWithEmbeddings);
      console.log(
        `✅ Stored ${chunksWithEmbeddings.length} chunks in database`
      );

      // Cleanup temporary files
      console.log(`🧹 Cleaning up temporary files...`);
      await this.githubService.cleanup(sessionId);
      console.log(`✅ Cleanup completed`);

      console.log(
        `🎉 Repository processing completed for session: ${sessionId}`
      );
      return repositoryId;
    } catch (error) {
      console.error("❌ Error processing repository:", error);
      // Cleanup on error
      await this.githubService.cleanup(sessionId).catch(console.error);
      throw error;
    }
  }

  async queryRepository(request: QueryRequest): Promise<QueryResponse> {
    const startTime = Date.now();

    try {
      log.processing(`Processing query for session: ${request.sessionId}`);
      log.info(`Query: ${request.question}`);

      // Check if this is a simple greeting that doesn't need vector search
      const isSimpleGreeting = this.isSimpleGreeting(request.question);

      let similarDocs: DocumentChunk[] = [];
      let context: string[] = [];

      if (!isSimpleGreeting) {
        // Generate embedding for the query
        log.processing("Generating embedding for query...");
        const queryEmbedding = await this.geminiService.generateEmbedding(
          request.question
        );
        log.success("Query embedding generated");

        // Search for similar documents
        log.processing("Searching for similar documents...");
        similarDocs = await this.qdrantService.searchSimilar(
          queryEmbedding,
          request.options?.maxResults || 5,
          request.sessionId
        );
        log.info(`Found ${similarDocs.length} similar documents`);

        // Filter by cosine similarity threshold
        const minScore = 0.75; // adjust as needed
        let filteredDocs = similarDocs.filter(
          (doc) => (doc.metadata.score || 0) >= minScore
        );
        if (filteredDocs.length === 0) {
          // Fallback: try to find README.md chunk
          const readmeDoc = similarDocs.find((doc) =>
            doc.filePath.toLowerCase().includes("readme")
          );
          if (readmeDoc) {
            filteredDocs = [readmeDoc];
            log.warn(
              "No highly relevant code found, falling back to README.md chunk."
            );
          } else if (similarDocs.length > 0) {
            // Fallback: take top 1-2 most central chunks (highest average similarity)
            filteredDocs = similarDocs.slice(0, 2);
            log.warn(
              "No highly relevant code found, falling back to top available chunks."
            );
          } else {
            throw new Error("No relevant code found for your query.");
          }
        }
        similarDocs = filteredDocs;

        // Log debug info about retrieved documents
        if (similarDocs.length > 0) {
          log.debug(
            `Top result from: ${similarDocs[0].filePath}, score: ${similarDocs[0].metadata.score}`
          );

          // Check for potential irrelevant results
          const potentiallyIrrelevant = similarDocs.some((doc) => {
            const content = doc.content.toLowerCase();
            return (
              content.includes("whatsapp") ||
              content.includes("twilio") ||
              content.includes("python")
            );
          });

          if (potentiallyIrrelevant) {
            log.warn(
              "Some retrieved documents may be from a different codebase"
            );
          }
        }

        // Extract context from similar documents
        context = similarDocs.map((doc) => doc.content);
      } else {
        log.info("Detected simple greeting, skipping vector search");
      }

      // Generate response using Gemini
      log.processing("Generating AI response using Gemini...");
      const answer = await this.geminiService.generateResponse(
        request.question,
        context,
        similarDocs.map((doc) => ({
          filePath: doc.filePath,
          startLine: doc.startLine,
          endLine: doc.endLine,
        }))
      );

      const processingTime = Date.now() - startTime;
      log.success(`Query processed successfully in ${processingTime}ms`);

      return {
        answer,
        sources: similarDocs.map((doc) => ({
          filePath: doc.filePath,
          content: doc.content,
          score: doc.metadata.score || 0,
          startLine: doc.startLine,
          endLine: doc.endLine,
        })),
        repositoryId: request.repositoryId,
        processingTime,
      };
    } catch (error: any) {
      log.error("Error querying repository:", error);
      // Custom error handling
      if (error.message && error.message.includes("No relevant code found")) {
        throw new Error(
          "No relevant code found for your query. Try asking about a specific file or function."
        );
      }
      if (
        error.message &&
        error.message.includes("repository is still processing")
      ) {
        throw new Error(
          "Repository is still processing. Please wait and try again."
        );
      }
      throw error;
    }
  }

  private isSimpleGreeting(question: string): boolean {
    const greetings = [
      "hello",
      "hi",
      "hey",
      "greetings",
      "good morning",
      "good afternoon",
      "good evening",
    ];
    const lowerQuestion = question.toLowerCase().trim();
    return (
      greetings.some(
        (greeting) =>
          lowerQuestion === greeting || lowerQuestion.startsWith(greeting + " ")
      ) && lowerQuestion.length < 50
    );
  }

  private async generateEmbeddings(
    chunks: DocumentChunk[]
  ): Promise<DocumentChunk[]> {
    console.log("Generating embeddings...");

    const batchSize = 10; // Process in batches to avoid rate limits
    const chunksWithEmbeddings: DocumentChunk[] = [];

    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const texts = batch.map((chunk) => chunk.content);

      try {
        const embeddings = await this.geminiService.generateEmbeddings(texts);

        batch.forEach((chunk, index) => {
          chunksWithEmbeddings.push({
            ...chunk,
            embedding: embeddings[index],
          });
        });

        console.log(
          `Generated embeddings for batch ${
            Math.floor(i / batchSize) + 1
          }/${Math.ceil(chunks.length / batchSize)}`
        );

        // Small delay to respect rate limits
        if (i + batchSize < chunks.length) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.error(`Error generating embeddings for batch ${i}:`, error);
        // Add chunks without embeddings as fallback
        batch.forEach((chunk) => {
          chunksWithEmbeddings.push({
            ...chunk,
            embedding: [], // Empty embedding as fallback
          });
        });
      }
    }

    return chunksWithEmbeddings;
  }

  async cleanupSession(sessionId: string): Promise<void> {
    try {
      await Promise.all([
        this.qdrantService.deleteBySessionId(sessionId),
        this.githubService.cleanup(sessionId),
      ]);
      console.log(`Session cleanup completed: ${sessionId}`);
    } catch (error) {
      console.error("Error during session cleanup:", error);
      throw error;
    }
  }
}
