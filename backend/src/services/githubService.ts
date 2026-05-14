import simpleGit from "simple-git";
import { promises as fs } from "fs";
import path from "path";
import { CONFIG } from "../config/index.js";
import { DocumentChunk } from "../types/index.js";
import { log } from "../utils/logger.js";

export class GitHubService {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(process.cwd(), "temp");
  }

  async cloneRepository(url: string, sessionId: string): Promise<string> {
    try {
      log.info(`Cloning repository: ${url}`);
      const repoName = this.extractRepoName(url);
      const cloneDir = path.join(this.tempDir, sessionId, repoName);

      // Ensure temp directory exists
      await fs.mkdir(cloneDir, { recursive: true });
      log.processing(`Creating directory: ${cloneDir}`);

      const git = simpleGit();
      await git.clone(url, cloneDir, ["--depth", "1"]);

      log.success(`Repository cloned successfully to: ${cloneDir}`);
      return cloneDir;
    } catch (error) {
      log.error("Failed to clone repository:", error);
      throw new Error("Failed to clone repository");
    }
  }

  async processRepository(
    repoPath: string,
    sessionId: string,
    repositoryId: string
  ): Promise<DocumentChunk[]> {
    try {
      log.processing(`Processing repository at: ${repoPath}`);
      const chunks: DocumentChunk[] = [];
      await this.processDirectory(
        repoPath,
        repoPath,
        chunks,
        sessionId,
        repositoryId
      );
      log.success(
        `Repository processed successfully. Generated ${chunks.length} chunks`
      );
      return chunks;
    } catch (error) {
      log.error("Failed to process repository:", error);
      throw new Error("Failed to process repository");
    }
  }

  private async processDirectory(
    dirPath: string,
    rootPath: string,
    chunks: DocumentChunk[],
    sessionId: string,
    repositoryId: string
  ): Promise<void> {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        // Skip common non-code directories
        const skipDirs = [
          ".git",
          "node_modules",
          "dist",
          "build",
          ".next",
          "__pycache__",
        ];
        if (!skipDirs.includes(entry.name)) {
          await this.processDirectory(
            fullPath,
            rootPath,
            chunks,
            sessionId,
            repositoryId
          );
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (CONFIG.PROCESSING.SUPPORTED_EXTENSIONS.includes(ext)) {
          await this.processFile(
            fullPath,
            rootPath,
            chunks,
            sessionId,
            repositoryId
          );
        }
      }
    }
  }

  private async processFile(
    filePath: string,
    rootPath: string,
    chunks: DocumentChunk[],
    sessionId: string,
    repositoryId: string
  ): Promise<void> {
    try {
      const stats = await fs.stat(filePath);

      // Skip large files
      if (stats.size > CONFIG.PROCESSING.MAX_FILE_SIZE) {
        console.log(`Skipping large file: ${filePath}`);
        return;
      }

      const content = await fs.readFile(filePath, "utf-8");
      const relativePath = path.relative(rootPath, filePath);
      const language = this.detectLanguage(path.extname(filePath));

      // Split content into chunks
      const fileChunks = this.chunkContent(
        content,
        CONFIG.PROCESSING.CHUNK_SIZE,
        CONFIG.PROCESSING.CHUNK_OVERLAP
      );

      fileChunks.forEach((chunkContent, index) => {
        const lines = content.split("\n");
        const chunkLines = chunkContent.split("\n");
        const startLine = this.findStartLine(lines, chunkLines);

        chunks.push({
          id: `${repositoryId}_${relativePath}_${index}`,
          repositoryId,
          filePath: relativePath,
          content: chunkContent,
          startLine,
          endLine: startLine + chunkLines.length - 1,
          language,
          metadata: {
            fileType: path.extname(filePath),
            size: stats.size,
            lastModified: stats.mtime,
            sessionId,
          },
        });
      });
    } catch (error) {
      console.error(`Error processing file ${filePath}:`, error);
    }
  }

  private chunkContent(
    content: string,
    chunkSize: number,
    overlap: number
  ): string[] {
    const chunks: string[] = [];
    const words = content.split(/\s+/);

    for (let i = 0; i < words.length; i += chunkSize - overlap) {
      const chunk = words.slice(i, i + chunkSize).join(" ");
      chunks.push(chunk);

      if (i + chunkSize >= words.length) break;
    }

    return chunks;
  }

  private findStartLine(fileLines: string[], chunkLines: string[]): number {
    const firstChunkLine = chunkLines[0];
    const index = fileLines.findIndex((line) =>
      line.includes(firstChunkLine.substring(0, 50))
    );
    return Math.max(1, index + 1); // 1-based line numbers
  }

  private detectLanguage(extension: string): string {
    const langMap: { [key: string]: string } = {
      ".js": "javascript",
      ".ts": "typescript",
      ".py": "python",
      ".java": "java",
      ".cpp": "cpp",
      ".c": "c",
      ".cs": "csharp",
      ".php": "php",
      ".rb": "ruby",
      ".go": "go",
      ".rs": "rust",
      ".md": "markdown",
      ".json": "json",
      ".yml": "yaml",
      ".yaml": "yaml",
    };

    return langMap[extension] || "text";
  }

  private extractRepoName(url: string): string {
    const match = url.match(/github\.com\/[^\/]+\/([^\/]+)/);
    return match ? match[1].replace(".git", "") : "unknown";
  }

  async cleanup(sessionId: string): Promise<void> {
    try {
      const sessionDir = path.join(this.tempDir, sessionId);
      await fs.rm(sessionDir, { recursive: true, force: true });
      console.log(`Cleaned up session directory: ${sessionDir}`);
    } catch (error) {
      console.error("Error cleaning up:", error);
    }
  }
}
