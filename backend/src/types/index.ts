export interface Repository {
  id: string;
  url: string;
  name: string;
  owner: string;
  clonedAt: Date;
  lastProcessed?: Date;
  status: "pending" | "processing" | "completed" | "failed";
  sessionId: string;
}

export interface DocumentChunk {
  id: string;
  repositoryId: string;
  filePath: string;
  content: string;
  startLine: number;
  endLine: number;
  language?: string;
  embedding?: number[];
  metadata: {
    fileType: string;
    size: number;
    lastModified: Date;
    sessionId?: string;
    score?: number;
  };
}

export interface QueryRequest {
  question: string;
  repositoryId: string;
  sessionId: string;
  options?: {
    maxResults?: number;
    scoreThreshold?: number;
  };
}

export interface QueryResponse {
  answer: string;
  sources: Array<{
    filePath: string;
    content: string;
    score: number;
    startLine: number;
    endLine: number;
  }>;
  repositoryId: string;
  processingTime: number;
}

export interface ProcessingJob {
  id: string;
  repositoryId: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  startedAt: Date;
  completedAt?: Date;
  error?: string;
}

export interface Session {
  id: string;
  createdAt: Date;
  lastAccessedAt: Date;
  repositories: string[];
}
