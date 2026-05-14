import { config } from "dotenv";

config();

export const CONFIG = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",

  // Qdrant Configuration
  QDRANT: {
    URL: process.env.QDRANT_URL || "http://localhost:6333",
    API_KEY: process.env.QDRANT_API_KEY,
    COLLECTION_NAME: process.env.QDRANT_COLLECTION || "repoquery_embeddings",
  },

  // Gemini Configuration
  GEMINI: {
    API_KEY: process.env.GEMINI_API_KEY,
    MODEL: process.env.GEMINI_MODEL || "gemini-1.5-flash",
    EMBEDDING_MODEL: process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004",
  },

  // GitHub Configuration
  GITHUB: {
    TOKEN: process.env.GITHUB_TOKEN,
  },

  // Processing Configuration
  PROCESSING: {
    CHUNK_SIZE: parseInt(process.env.CHUNK_SIZE || "1000"),
    CHUNK_OVERLAP: parseInt(process.env.CHUNK_OVERLAP || "200"),
    MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || "1048576"), // 1MB
    SUPPORTED_EXTENSIONS: [
      ".js",
      ".ts",
      ".py",
      ".java",
      ".cpp",
      ".c",
      ".h",
      ".cs",
      ".php",
      ".rb",
      ".go",
      ".rs",
      ".md",
      ".txt",
      ".json",
      ".yml",
      ".yaml",
    ],
  },

  // Rate Limiting
  RATE_LIMIT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },

  // Temporary directory for cloning repositories
  TEMP_DIR: process.env.TEMP_DIR || "./tmp",
};

export const validateConfig = () => {
  const required = ["OPENAI_API_KEY", "QDRANT_URL"];

  const missing = required.filter((key) => {
    const envKey = key.replace(/_/g, "_");
    return !process.env[envKey];
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
};
