import { QdrantClient } from "@qdrant/js-client-rest";
import { CONFIG } from "../config/index.js";
import { DocumentChunk } from "../types/index.js";
import { log } from "../utils/logger.js";

export class QdrantService {
  private client: QdrantClient;
  private collectionName: string;

  constructor() {
    this.client = new QdrantClient({
      url: CONFIG.QDRANT.URL,
      apiKey: CONFIG.QDRANT.API_KEY,
    });
    this.collectionName = CONFIG.QDRANT.COLLECTION_NAME;
  }

  async ensureCollection(): Promise<void> {
    try {
      log.processing("Checking if Qdrant collection exists...");
      const collections = await this.client.getCollections();
      const exists = collections.collections.some(
        (col) => col.name === this.collectionName
      );

      if (!exists) {
        log.warn(`Collection '${this.collectionName}' not found. Creating...`);
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: 768, // Gemini embedding size
            distance: "Cosine",
          },
        });

        // Create index for sessionId filtering
        log.processing("Creating index for sessionId filtering...");
        await this.client.createPayloadIndex(this.collectionName, {
          field_name: "metadata.sessionId",
          field_schema: "keyword",
        });

        log.success(
          `Created collection: ${this.collectionName} with sessionId index`
        );
      } else {
        log.info(`Collection '${this.collectionName}' already exists`);

        // Ensure the index exists for existing collections
        try {
          await this.client.createPayloadIndex(this.collectionName, {
            field_name: "metadata.sessionId",
            field_schema: "keyword",
          });
          log.info("SessionId index ensured for existing collection");
        } catch (indexError) {
          // Index might already exist, which is fine
          log.debug("SessionId index creation skipped (may already exist)");
        }
      }
    } catch (error) {
      log.error("Failed to ensure collection exists:", error);
      throw new Error("Failed to ensure collection exists");
    }
  }

  async upsertDocuments(documents: DocumentChunk[]): Promise<void> {
    try {
      await this.ensureCollection();

      log.processing(`Upserting ${documents.length} documents to Qdrant...`);
      const points = documents.map((doc, index) => ({
        id: index + Date.now(), // Simple ID generation
        vector: doc.embedding || [],
        payload: {
          content: doc.content,
          metadata: {
            ...doc.metadata,
            repositoryId: doc.repositoryId,
            filePath: doc.filePath,
            startLine: doc.startLine,
            endLine: doc.endLine,
            language: doc.language,
          },
        },
      }));

      await this.client.upsert(this.collectionName, {
        wait: true,
        points,
      });

      log.success(`Successfully upserted ${documents.length} documents`);
    } catch (error) {
      log.error("Failed to upsert documents:", error);
      throw new Error("Failed to upsert documents");
    }
  }

  async searchSimilar(
    queryEmbedding: number[],
    limit: number = 5,
    sessionId?: string
  ): Promise<DocumentChunk[]> {
    try {
      log.info(
        `Searching for similar documents (limit: ${limit}${
          sessionId ? `, session: ${sessionId}` : ""
        })`
      );

      let searchResult;

      // Always try to search with sessionId filter first for better session isolation
      if (sessionId) {
        try {
          searchResult = await this.client.search(this.collectionName, {
            vector: queryEmbedding,
            limit,
            with_payload: true,
            filter: {
              must: [
                {
                  key: "metadata.sessionId",
                  match: { value: sessionId },
                },
              ],
            },
          });

          log.info(
            `Session-filtered search returned ${searchResult.length} results`
          );

          // If we got results, use them. If not, fall back to global search
          if (searchResult.length === 0) {
            log.warn(
              "No results found for session, falling back to global search"
            );
            throw new Error("No session-specific results found");
          }
        } catch (filterError) {
          log.warn(
            "SessionId filtering failed, searching without filter:",
            filterError
          );

          // Fallback to search without filter
          searchResult = await this.client.search(this.collectionName, {
            vector: queryEmbedding,
            limit,
            with_payload: true,
          });

          log.info(`Global search returned ${searchResult.length} results`);
        }
      } else {
        // Search without filter
        searchResult = await this.client.search(this.collectionName, {
          vector: queryEmbedding,
          limit,
          with_payload: true,
        });

        log.info(`Unfiltered search returned ${searchResult.length} results`);
      }

      // Debug: Log information about the results
      if (searchResult.length > 0) {
        const firstResult = searchResult[0];
        const metadata = firstResult.payload?.metadata as any;
        log.debug(
          `First result from: ${metadata?.filePath || "unknown"}, session: ${
            metadata?.sessionId || "none"
          }`
        );
      }

      log.success(`Found ${searchResult.length} similar documents`);
      return searchResult.map((point) => {
        const metadata = point.payload?.metadata as any;
        return {
          id: point.id.toString(),
          content: point.payload?.content as string,
          repositoryId: metadata?.repositoryId || "",
          filePath: metadata?.filePath || "",
          startLine: metadata?.startLine || 0,
          endLine: metadata?.endLine || 0,
          language: metadata?.language,
          embedding: [], // Not needed for search results
          metadata: {
            fileType: metadata?.fileType || "",
            size: metadata?.size || 0,
            lastModified: metadata?.lastModified || new Date(),
            sessionId: metadata?.sessionId,
            score: point.score,
          },
        };
      });
    } catch (error) {
      log.error("Failed to search similar documents:", error);
      throw new Error("Failed to search similar documents");
    }
  }

  async deleteBySessionId(sessionId: string): Promise<void> {
    try {
      log.processing(`Deleting documents for session: ${sessionId}`);
      await this.client.delete(this.collectionName, {
        filter: {
          must: [
            {
              key: "metadata.sessionId",
              match: { value: sessionId },
            },
          ],
        },
      });
      log.success(`Successfully deleted documents for session: ${sessionId}`);
    } catch (error) {
      log.error("Failed to delete documents:", error);
      throw new Error("Failed to delete documents");
    }
  }
}
