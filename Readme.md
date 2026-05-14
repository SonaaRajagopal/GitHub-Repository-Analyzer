# GitHub Repository Analyzer



An AI-powered full-stack web application that analyzes GitHub repositories using Large Language Models and semantic code search. The platform visualizes repository structures, extracts live metadata, and enables developers to interact with codebases using natural language queries.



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

├── backend/    

├── frontend/                

├── vector-db    

└── README.md

```



---





## Future Improvements



- Multi-repository analysis

- GitHub OAuth authentication

- Repository summarization

- Code quality scoring

- Pull request analysis

- Support for multiple LLM providers







```
