# 🔍 GitHub Repository Analyzer



An AI-powered full-stack web application that analyzes GitHub repositories using Large Language Models, semantic code search, and Retrieval-Augmented Generation (RAG).



The platform helps developers understand unfamiliar codebases by visualizing repository structures, extracting live metadata, and enabling natural language interaction with source code using AI-powered semantic retrieval.



---



# ✨ Features



## 📂 Repository Structure Visualization

Analyze and explore complete repository structures interactively.



## 🤖 AI-Powered Code Understanding

Ask natural language questions about repositories and receive contextual AI-generated answers.



## 🔎 Semantic Code Search

Retrieve relevant code snippets using vector embeddings and semantic similarity search.



## ⚡ RAG-Based Query Pipeline

Combines semantic retrieval with LLM-based response generation for accurate repository insights.



## 📊 Live GitHub Metadata Extraction

Fetch repository details, contributors, commits, and project metadata using GitHub API.



## 🧠 Intelligent Code Chunking & Embeddings

Convert source code into embeddings for efficient retrieval and contextual querying.



## 💻 Modern Full-Stack Architecture

Built using ReactJS, Node.js, Express.js, LangChain, and QdrantDB.



---



# 🛠️ Tech Stack



| Component | Technology |

|---|---|

| Frontend | ReactJS, Vite |

| Backend | Node.js, Express.js |

| AI Integration | OpenAI API |

| Retrieval Pipeline | LangChain |

| Vector Database | QdrantDB |

| External APIs | GitHub API |



---



# 📌 Project Overview



The GitHub Repository Analyzer enables developers to interact with repositories using conversational AI and semantic code retrieval.



The platform can:



- Analyze GitHub repositories

- Visualize repository structures

- Extract repository metadata

- Generate embeddings for source code

- Perform semantic code retrieval

- Answer developer queries contextually

- Improve onboarding for unfamiliar codebases



The system leverages Retrieval-Augmented Generation (RAG) pipelines to provide accurate and context-aware repository insights.



---



# ⚙️ System Workflow



```text

User Enters GitHub Repository URL

                ↓

Backend Fetches Repository Data via GitHub API

                ↓

Repository Files & Source Code Extraction

                ↓

Code Chunking & OpenAI Embedding Generation

                ↓

Embeddings Stored in QdrantDB

                ↓

User Sends Natural Language Query

                ↓

LangChain RAG Pipeline Processes Query

                ↓

Relevant Code Chunks Retrieved Semantically

                ↓

OpenAI Generates Contextual Repository Answers

```



---



# 📂 Folder Structure



```bash

GitHub-Repository-Analyzer/

│

├── backend/                 # Express.js Backend APIs

├── frontend/                # ReactJS + Vite Frontend

├── vector-db/               # QdrantDB Configuration & Storage

└── README.md

```



---



# 🧠 AI & Retrieval Pipeline



## 🔍 Semantic Retrieval System



The platform converts repository source code into embeddings using OpenAI embedding models.



### Workflow:

- Source code chunking

- Embedding generation

- Vector storage in QdrantDB

- Semantic similarity search

- Context-aware retrieval



This enables highly relevant code retrieval even for complex developer queries.



---



# 🤖 Natural Language Repository Interaction



Developers can ask questions like:



- “What does this repository do?”

- “Explain the authentication flow.”

- “Where is the API routing implemented?”

- “Which files handle database operations?”

- “How does state management work here?”



The AI retrieves relevant code context and generates intelligent explanations using LLMs.



---



# 🚀 Key Functionalities



## 📦 GitHub Repository Analysis

Analyze public repositories directly using GitHub URLs.



## 🧠 AI-Based Code Understanding

Generate contextual repository explanations using OpenAI.



## 🔎 Semantic Code Retrieval

Retrieve relevant code snippets using vector similarity search.



## 📊 Repository Metadata Extraction

Fetch live repository metadata and structural insights.



## ⚡ Scalable RAG Architecture
Efficiently combine retrieval and generation pipelines for accurate responses.

