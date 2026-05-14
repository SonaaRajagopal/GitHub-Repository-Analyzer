# GitHub Repository Analyzer



An AI-powered full-stack web application that analyzes GitHub repositories using Large Language Models and semantic code search. The platform visualizes repository structures, extracts live metadata, and enables developers to interact with codebases using natural language queries.



---



## Features



- Repository structure and file hierarchy visualization

- Live GitHub repository metadata integration

- AI-powered source code analysis using OpenAI API

- Natural language code assistant for repository querying

- Retrieval-Augmented Generation (RAG) pipeline using LangChain

- Semantic code search with Qdrant Vector Database

- Function-level query answering

- Secure session-based authentication

- Full-stack architecture with React frontend and Express backend



---



## Tech Stack



### Frontend

- ReactJS

- Vite



### Backend

- Node.js

- Express.js



### AI & Retrieval

- OpenAI API

- LangChain

- QdrantDB



### APIs

- GitHub API



---



## System Workflow



1. User enters a GitHub repository URL

2. Backend fetches repository files and metadata using GitHub API

3. Source code is chunked and embedded using OpenAI embeddings

4. Embeddings are stored in QdrantDB

5. User queries are processed through the LangChain RAG pipeline

6. Relevant code chunks are retrieved semantically

7. OpenAI generates contextual answers about the repository



---



## Folder Structure



```bash

GitHub-Repository-Analyzer/

│

├── client/                 # React Frontend

├── server/                 # Express Backend

├── routes/                 # API Routes

├── controllers/            # Backend Controllers

├── services/               # LangChain & OpenAI Services

├── vector-db/              # QdrantDB Integration

├── utils/                  # Helper Functions

└── README.md

```



---



## Installation



### Clone the Repository



```bash

git clone https://github.com/SonaaRajagopal/GitHub-Repository-Analyzer.git

```



### Navigate to the Project



```bash

cd GitHub-Repository-Analyzer

```



### Install Frontend Dependencies



```bash

cd client

npm install

```



### Install Backend Dependencies



```bash

cd ../server

npm install

```



---



## Environment Variables



Create a `.env` file inside the server directory.



```env

OPENAI_API_KEY=your_openai_api_key

GITHUB_TOKEN=your_github_token

QDRANT_URL=your_qdrant_url

QDRANT_API_KEY=your_qdrant_api_key

```



---



## Run the Application



### Start Backend



```bash

cd server

npm run dev

```



### Start Frontend



```bash

cd client

npm run dev

```



---



## Future Improvements



- Multi-repository analysis

- GitHub OAuth authentication

- Repository summarization

- Code quality scoring

- Pull request analysis

- Support for multiple LLM providers



---



## Author



Sonaa Rajagopal



```
