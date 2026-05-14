# RepoQuery Backend

A powerful backend service for analyzing GitHub repositories using AI embeddings and Google Gemini.

## Features

- 🔍 **Repository Analysis**: Clone and process GitHub repositories
- 🧠 **AI-Powered Queries**: Use Google Gemini for intelligent code analysis
- 📊 **Vector Database**: Store and search code embeddings with Qdrant
- 🛡️ **Security**: Rate limiting, validation, and error handling
- 📝 **Session Management**: Track processing sessions and queries
- 🚀 **RESTful API**: Clean, well-documented API endpoints

## Architecture

```
src/
├── config/          # Configuration and environment variables
├── controllers/     # Request handlers and business logic
├── middlewares/     # Express middlewares (auth, validation, etc.)
├── routes/         # API route definitions
├── services/       # Core business services
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
└── index.ts        # Main application entry point
```

## Prerequisites

- Node.js 18+
- npm or yarn
- Qdrant vector database running on port 6333
- Google Gemini API key

## Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd RepoQuery/backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Setup environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start Qdrant (using Docker)**

   ```bash
   cd ../vector-db
   docker-compose up -d
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:5000/api/v1`

## Environment Variables

| Variable         | Description                    | Default                 |
| ---------------- | ------------------------------ | ----------------------- |
| `PORT`           | Server port                    | `5000`                  |
| `NODE_ENV`       | Environment                    | `development`           |
| `FRONTEND_URL`   | Frontend URL for CORS          | `http://localhost:5173` |
| `QDRANT_URL`     | Qdrant database URL            | `http://localhost:6333` |
| `QDRANT_API_KEY` | Qdrant API key (optional)      |                         |
| `GEMINI_API_KEY` | Google Gemini API key          | **Required**            |
| `GITHUB_TOKEN`   | GitHub token for private repos |                         |

## API Endpoints

### Repository Management

#### Create Session

```http
POST /api/v1/repositories/sessions
Content-Type: application/json

{
  "repositoryUrl": "https://github.com/user/repo"
}
```

#### Process Repository

```http
POST /api/v1/repositories/process
Content-Type: application/json

{
  "url": "https://github.com/user/repo",
  "sessionId": "session_id_here"
}
```

#### Get Processing Status

```http
GET /api/v1/repositories/sessions/{sessionId}/status
```

#### Delete Session

```http
DELETE /api/v1/repositories/sessions/{sessionId}
```

### Querying

#### Query Repository

```http
POST /api/v1/query
Content-Type: application/json

{
  "sessionId": "session_id_here",
  "query": "How does authentication work in this codebase?",
  "k": 5
}
```

#### Get Query History

```http
GET /api/v1/query/history/{sessionId}
```

### Health Check

```http
GET /api/v1/health
```

## Usage Flow

1. **Create a session** with a GitHub repository URL
2. **Process the repository** using the session ID
3. **Check processing status** until completion
4. **Query the repository** with natural language questions
5. **Get AI-powered responses** with relevant code snippets

## Services

### GeminiService

- Generates embeddings using Google's embedding models
- Provides AI-powered responses based on code context
- Handles rate limiting and error recovery

### QdrantService

- Manages vector database operations
- Stores and retrieves code embeddings
- Performs similarity searches

### GitHubService

- Clones repositories securely
- Processes code files and creates chunks
- Handles cleanup of temporary files

### ProcessingService

- Orchestrates the entire pipeline
- Manages the flow from cloning to embedding storage
- Handles query processing and response generation

## Development

### Scripts

```bash
npm run dev       # Start development server with hot reload
npm run build     # Build TypeScript to JavaScript
npm run start     # Start production server
npm run clean     # Clean build directory
```

### Code Quality

The project uses:

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Joi for request validation
- Winston for logging

## Error Handling

The API uses consistent error responses:

```json
{
  "status": "error",
  "message": "Error description"
}
```

Common HTTP status codes:

- `200` - Success
- `201` - Created
- `202` - Accepted (async processing)
- `400` - Bad Request
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

Different endpoints have different rate limits:

- **Strict**: 10 requests per 5 minutes (processing)
- **Moderate**: 50 requests per 15 minutes (sessions)
- **Default**: 100 requests per 15 minutes (queries)

## Security

- CORS configuration for frontend integration
- Helmet for security headers
- Request validation with Joi schemas
- Rate limiting to prevent abuse
- Input sanitization and file size limits

## Monitoring

The service includes:

- Health check endpoint
- Request logging with Morgan
- Error logging with Winston
- Processing time tracking
- Session cleanup automation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
