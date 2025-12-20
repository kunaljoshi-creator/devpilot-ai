# DevPilot AI - Product Documentation

## 📋 Table of Contents

1. [Product Overview](#product-overview)
2. [Core Features](#core-features)
3. [Technical Architecture](#technical-architecture)
4. [How It Works](#how-it-works)
5. [Data Models](#data-models)
6. [API Structure](#api-structure)
7. [Technology Stack](#technology-stack)

---

## 🎯 Product Overview

**DevPilot AI** is a comprehensive SaaS platform that leverages Google Gemini AI to help developers with:

- **AI-Powered Architecture Generation** - Generate complete system architectures from natural language prompts
- **Intelligent Repository Analysis** - Analyze GitHub repositories for bugs, code smells, and security issues
- **RAG-Based Codebase Search** - Index and query codebases using Retrieval-Augmented Generation
- **Conversation Management** - Claude-like chat interface for AI interactions

### What Problem Does It Solve?

DevPilot AI addresses key challenges in software development:

1. **Architecture Design** - Eliminates the time-consuming process of designing system architectures from scratch
2. **Code Quality** - Automates repository analysis to identify bugs, security issues, and code smells
3. **Codebase Understanding** - Enables developers to quickly understand large codebases through AI-powered search
4. **Documentation** - Auto-generates comprehensive documentation including READMEs and diagrams

---

## 🚀 Core Features

### 1. AI Architecture Generator

**Purpose**: Generate production-ready system architectures from natural language descriptions.

**Capabilities**:

- **System Architecture** - High-level system design and component descriptions
- **API Routes** - Complete REST API endpoint definitions with request/response schemas
- **Database Schema** - Full database design with tables, columns, relationships, and indexes
- **Mermaid Diagrams** - Visual diagrams (architecture, ERD, sequence, flowcharts)
- **File Structure** - Complete project folder/file organization
- **Backend Code** - Code templates for models, controllers, services, and routes

**How It Works**:

1. User provides a natural language prompt describing their application (e.g., "Build an e-commerce platform with user authentication, product catalog, and payment processing")
2. The system uses Google Gemini AI with structured output generation (AI SDK)
3. Each component is generated using specialized Zod schemas for validation
4. Results can be streamed in real-time or generated as a complete package
5. Generated architectures are saved to the database for future reference

**Technical Implementation**:

- Uses `@ai-sdk/google` with `generateObject` for structured outputs
- Streaming support via `streamText` for real-time generation
- Component-based generation allows selecting specific outputs (e.g., only database schema)
- Zod schemas ensure type-safe, validated outputs

### 2. Repository Analyzer

**Purpose**: Analyze GitHub repositories to identify code quality issues and generate documentation.

**Capabilities**:

- **Bug Detection** - Identifies potential bugs and logic errors
- **Code Smell Analysis** - Detects anti-patterns and maintainability issues
- **Security Scanning** - Finds security vulnerabilities and unsafe practices
- **Improvement Suggestions** - Provides actionable recommendations
- **README Generation** - Auto-generates comprehensive README documentation
- **Metrics Collection** - Tracks files analyzed and lines of code

**How It Works**:

1. User provides a GitHub repository URL
2. System clones the repository using `simple-git`
3. Reads and analyzes code files (filters out binaries, node_modules, etc.)
4. Uses Google Gemini AI to analyze code for issues
5. Generates structured analysis results with severity levels
6. Creates a comprehensive README based on codebase analysis
7. Stores results in PostgreSQL with status tracking (PENDING → PROCESSING → COMPLETED/FAILED)

**Technical Implementation**:

- Repository cloning with cleanup utilities
- File reading with smart filtering (ignores binaries, dependencies)
- Structured AI analysis with categorized findings
- Async processing with status updates
- Error handling and recovery mechanisms

### 3. RAG (Retrieval-Augmented Generation)

**Purpose**: Enable intelligent codebase search and question-answering using vector embeddings.

**Capabilities**:

- **Codebase Indexing** - Converts code into searchable vector embeddings
- **Semantic Search** - Find relevant code based on meaning, not just keywords
- **Context-Aware Answers** - Provides detailed answers with code examples
- **Multi-Language Support** - Works with any programming language
- **Configurable Chunking** - Customizable chunk size and overlap for optimal retrieval

**How It Works**:

1. **Indexing Phase**:

   - Clone or read the target repository
   - Split code into chunks (default: 1000 chars with 200 char overlap)
   - Generate embeddings using Google's `text-embedding-004` model
   - Store embeddings in Qdrant vector database
   - Track metadata (file paths, language, chunk positions)

2. **Query Phase**:
   - User asks a question about the codebase
   - Generate embedding for the question
   - Perform similarity search in Qdrant (default: top 5 results)
   - Retrieve relevant code chunks with metadata
   - Build context from retrieved chunks
   - Use Gemini AI to generate comprehensive answer
   - Return answer with source references

**Technical Implementation**:

- **Vector Store**: Qdrant for high-performance vector search
- **Embeddings**: Google `text-embedding-004` (768 dimensions)
- **Chunking**: LangChain's `RecursiveCharacterTextSplitter`
- **Context Building**: Formats code chunks with file paths and syntax highlighting
- **Streaming Support**: Real-time answer generation via SSE (Server-Sent Events)

### 4. Conversation Management

**Purpose**: Provide a Claude-like chat interface for managing AI conversations.

**Capabilities**:

- **Multi-Conversation Support** - Create and manage multiple chat sessions
- **Message History** - Full conversation history with timestamps
- **Search** - Find conversations by content or title
- **Pagination** - Efficient loading of conversation lists
- **Soft Delete** - Conversations can be deleted without losing data permanently
- **Metadata Storage** - Store additional context and settings per conversation

**How It Works**:

1. Users create conversations (optionally with a first message)
2. Messages are added with roles (user/assistant) and content
3. Conversations auto-generate titles or accept user-defined titles
4. Full CRUD operations supported (Create, Read, Update, Delete)
5. Search functionality scans message content and titles
6. Pagination for efficient data loading

**Technical Implementation**:

- PostgreSQL storage with Prisma ORM
- Soft deletes using `deletedAt` timestamp
- Indexed queries for performance (userId, createdAt)
- JSON metadata field for flexible data storage
- Transaction support for data consistency

### 5. Project Management

**Purpose**: Save and organize generated architectures and analysis results.

**Capabilities**:

- **Project Types**: ARCHITECTURE, REPO_ANALYSIS, RAG, or COMBINED
- **Tagging System** - Organize projects with custom tags
- **Metadata Storage** - Flexible JSON storage for additional data
- **Soft Delete** - Projects can be recovered if deleted
- **User Isolation** - Each user's projects are private

**How It Works**:

1. After generating architecture or analyzing a repository, results are saved as projects
2. Projects link to specific feature results (Architecture, RepoAnalysis, RAGIndex)
3. Users can list, retrieve, update, or delete their projects
4. Projects support tags for organization and filtering
5. Full audit trail with creation and update timestamps

---

## 🏗️ Technical Architecture

### System Architecture

```mermaid
graph TB
    Client[Frontend Client] --> API[Express API Server]
    API --> Auth[Authentication Layer]
    Auth --> Controllers[Controllers]
    Controllers --> Services[Business Logic Services]
    Services --> AI[Google Gemini AI]
    Services --> DB[(PostgreSQL)]
    Services --> Vector[(Qdrant Vector DB)]
    Services --> Git[GitHub API]

    subgraph "Core Services"
        Services --> ArchService[Architecture Service]
        Services --> RepoService[Repository Service]
        Services --> RAGService[RAG Service]
        Services --> ConvService[Conversation Service]
    end
```

### Request Flow

1. **Client Request** → Express API
2. **CORS Middleware** → Validates origin
3. **Rate Limiting** → Prevents abuse
4. **Authentication** → JWT verification
5. **Validation** → Zod schema validation
6. **Controller** → Handles HTTP request/response
7. **Service** → Business logic execution
8. **External Services** → AI, Database, Vector Store
9. **Response** → JSON or Server-Sent Events (SSE)

### Clean Architecture Layers

```
┌─────────────────────────────────────┐
│         Routes (API Endpoints)       │  ← HTTP Interface
├─────────────────────────────────────┤
│      Controllers (Request Handlers)  │  ← Presentation Layer
├─────────────────────────────────────┤
│      Services (Business Logic)       │  ← Application Layer
├─────────────────────────────────────┤
│      Utils & Middleware              │  ← Infrastructure Layer
├─────────────────────────────────────┤
│   Database & External Services       │  ← Data Layer
└─────────────────────────────────────┘
```

---

## 🔄 How It Works

### Architecture Generation Workflow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Controller
    participant Service
    participant Gemini AI
    participant Database

    User->>API: POST /api/architecture/generate
    API->>Controller: Validate & Route
    Controller->>Service: generateArchitecture(prompt)

    Service->>Gemini AI: Generate System Architecture
    Gemini AI-->>Service: Architecture Text

    Service->>Gemini AI: Generate API Routes
    Gemini AI-->>Service: Structured Routes

    Service->>Gemini AI: Generate Database Schema
    Gemini AI-->>Service: Schema Definition

    Service->>Gemini AI: Generate Mermaid Diagrams
    Gemini AI-->>Service: Diagram Code

    Service->>Gemini AI: Generate File Structure
    Gemini AI-->>Service: Folder Tree

    Service->>Gemini AI: Generate Backend Code
    Gemini AI-->>Service: Code Templates

    Service->>Database: Save Architecture
    Database-->>Service: Saved Project

    Service-->>Controller: Complete Architecture
    Controller-->>API: JSON Response
    API-->>User: Architecture Result
```

### RAG Indexing & Query Workflow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Service
    participant Git
    participant Chunker
    participant Embedder
    participant Qdrant

    Note over User,Qdrant: INDEXING PHASE
    User->>API: POST /api/rag/index
    API->>Service: indexForRAG(repoUrl)
    Service->>Git: Clone Repository
    Git-->>Service: Local Files
    Service->>Chunker: Split into Chunks
    Chunker-->>Service: Code Chunks
    Service->>Embedder: Generate Embeddings
    Embedder-->>Service: Vector Embeddings
    Service->>Qdrant: Store Vectors
    Qdrant-->>Service: Index Created
    Service-->>API: Index Complete

    Note over User,Qdrant: QUERY PHASE
    User->>API: POST /api/rag/query
    API->>Service: queryRAG(question)
    Service->>Embedder: Embed Question
    Embedder-->>Service: Query Vector
    Service->>Qdrant: Similarity Search
    Qdrant-->>Service: Top K Chunks
    Service->>Gemini AI: Generate Answer(context)
    Gemini AI-->>Service: AI Response
    Service-->>API: Answer + Sources
    API-->>User: Query Result
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant API
    participant AuthService
    participant Database
    participant GitHub

    Note over User,GitHub: EMAIL/PASSWORD AUTH
    User->>API: POST /api/auth/register
    API->>AuthService: registerUser(email, password)
    AuthService->>AuthService: Hash Password (bcrypt)
    AuthService->>Database: Create User
    Database-->>AuthService: User Created
    AuthService->>AuthService: Generate JWT
    AuthService-->>API: Token + User
    API-->>User: Authentication Success

    Note over User,GitHub: GITHUB OAUTH
    User->>GitHub: Authorize App
    GitHub-->>User: Redirect with Code
    User->>API: POST /api/auth/github
    API->>AuthService: handleGitHubOAuth(code)
    AuthService->>GitHub: Exchange Code for Token
    GitHub-->>AuthService: Access Token
    AuthService->>GitHub: Fetch User Profile
    GitHub-->>AuthService: User Data
    AuthService->>Database: Find or Create User
    Database-->>AuthService: User Record
    AuthService->>AuthService: Generate JWT
    AuthService-->>API: Token + User
    API-->>User: Authentication Success
```

---

## 📊 Data Models

### User & Authentication

```typescript
User {
  id: string (ULID)
  email: string (unique)
  password: string (hashed)
  name: string
  image: string
  role: USER | ADMIN
  emailVerified: DateTime

  // Relations
  accounts: Account[]      // OAuth providers
  sessions: Session[]      // Active sessions
  projects: Project[]      // User's projects
  apiKeys: ApiKey[]        // API authentication
  conversations: Conversation[]

  // Audit
  createdAt, updatedAt, deletedAt
}

Account {
  id: string
  userId: string
  provider: EMAIL | GITHUB
  providerAccountId: string
  accessToken, refreshToken, expiresAt
  metadata: JSON
}

Session {
  id: string
  sessionToken: string (unique)
  userId: string
  expires: DateTime
  ipAddress, userAgent
}
```

### Project & Features

```typescript
Project {
  id: string (ULID)
  userId: string
  name: string
  description: string
  type: ARCHITECTURE | REPO_ANALYSIS | RAG | COMBINED
  prompt: string
  tags: string[]
  metadata: JSON

  // Relations (one-to-one)
  architecture: Architecture
  repoAnalysis: RepoAnalysis
  ragIndex: RAGIndex

  // Audit
  createdAt, updatedAt, deletedAt
}

Architecture {
  id: string
  projectId: string (unique)

  // Generated Content
  systemArchitecture: string
  apiRoutes: JSON[]
  databaseSchema: JSON
  mermaidDiagrams: JSON[]
  fileStructure: JSON
  backendCode: JSON[]

  // Metadata
  techStack: string[]
  estimatedComplexity: string
}

RepoAnalysis {
  id: string
  projectId: string (unique)

  // Repository Info
  repoUrl: string
  repoName: string
  repoBranch: string

  // Analysis Results
  status: PENDING | PROCESSING | COMPLETED | FAILED
  summary: string
  bugs: JSON[]
  codeSmells: JSON[]
  securityIssues: JSON[]
  suggestions: JSON[]
  generatedReadme: string

  // Metrics
  filesAnalyzed: number
  linesOfCode: number
  errorMessage: string

  completedAt: DateTime
}

RAGIndex {
  id: string
  projectId: string (unique)

  // Qdrant Collection
  collectionName: string (unique)

  // Repository Info
  repoUrl: string
  repoName: string
  status: PENDING | PROCESSING | COMPLETED | FAILED

  // Statistics
  totalDocuments: number
  totalChunks: number

  // Configuration
  chunkSize: number (default: 1000)
  chunkOverlap: number (default: 200)
  embeddingModel: string (default: "text-embedding-004")

  // Query History
  queryHistory: JSON[]
  errorMessage: string

  completedAt: DateTime
}
```

### Conversations

```typescript
Conversation {
  id: string (ULID)
  userId: string
  title: string (default: "New Conversation")
  metadata: JSON

  // Relations
  messages: Message[]

  // Audit
  createdAt, updatedAt, deletedAt
}

Message {
  id: string (ULID)
  conversationId: string
  role: "user" | "assistant"
  content: string
  metadata: JSON  // Code snippets, file references, etc.

  createdAt: DateTime
}
```

---

## 🔌 API Structure

### Architecture Endpoints

```
POST   /api/architecture/generate          - Generate complete architecture
POST   /api/architecture/generate/stream   - Stream architecture generation
POST   /api/architecture/component         - Generate specific component
```

### Repository Analysis Endpoints

```
POST   /api/repo/analyze                   - Analyze GitHub repository
```

### RAG Endpoints

```
POST   /api/rag/index                      - Index codebase for RAG
POST   /api/rag/query                      - Query indexed codebase
POST   /api/rag/query/stream               - Stream RAG query response
```

### Project Management Endpoints

```
POST   /api/projects                       - Create/save project
GET    /api/projects                       - List user's projects
GET    /api/projects/:id                   - Get project by ID
PUT    /api/projects/:id                   - Update project
DELETE /api/projects/:id                   - Delete project (soft)
```

### Authentication Endpoints

```
POST   /api/auth/register                  - Register with email/password
POST   /api/auth/login                     - Login with email/password
POST   /api/auth/github                    - GitHub OAuth authentication
POST   /api/auth/logout                    - Logout (delete session)
GET    /api/auth/me                        - Get current user profile
PUT    /api/auth/profile                   - Update user profile
PUT    /api/auth/password                  - Change password
```

### Conversation Endpoints

```
POST   /api/conversations                  - Create conversation
GET    /api/conversations                  - List conversations (paginated)
GET    /api/conversations/search           - Search conversations
GET    /api/conversations/:id              - Get conversation with messages
PUT    /api/conversations/:id              - Update conversation title
DELETE /api/conversations/:id              - Delete conversation (soft)
POST   /api/conversations/:id/messages     - Add message to conversation
```

---

## 🛠️ Technology Stack

### Backend Framework

- **Express.js** - Web application framework
- **TypeScript** - Type-safe JavaScript
- **Node.js 18+** - Runtime environment

### AI & Machine Learning

- **Google Gemini AI** - Large language model
  - `@google/generative-ai` - Official SDK
  - `@ai-sdk/google` - Vercel AI SDK integration
- **AI SDK** - Structured output generation and streaming
- **LangChain** - RAG pipeline and text processing

### Databases

- **PostgreSQL** - Primary relational database
- **Prisma ORM** - Type-safe database client
- **Qdrant** - Vector database for embeddings

### Authentication & Security

- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **express-rate-limit** - API rate limiting

### Validation & Schemas

- **Zod** - Runtime type validation
- **express-validator** - Request validation

### External Integrations

- **GitHub API** - Repository access via `@octokit/rest`
- **simple-git** - Git operations

### Utilities

- **Pino** - High-performance logging
- **Axios** - HTTP client
- **UUID/ULID** - Unique identifier generation
- **dotenv** - Environment configuration

### Development Tools

- **tsx** - TypeScript execution
- **Jest** - Testing framework
- **ESLint** - Code linting
- **Swagger** - API documentation

---

## 🔐 Security Features

1. **Authentication**

   - JWT-based authentication
   - Secure password hashing with bcrypt (10 rounds)
   - OAuth support (GitHub)
   - Session management with expiration

2. **Authorization**

   - User role-based access (USER, ADMIN)
   - User-scoped data isolation
   - API key authentication support

3. **API Protection**

   - Rate limiting (configurable per endpoint)
   - CORS configuration
   - Helmet security headers
   - Input validation with Zod schemas

4. **Data Security**
   - Soft deletes for data recovery
   - Audit trails (createdAt, updatedAt)
   - Secure token storage
   - Environment-based secrets

---

## 📈 Scalability & Performance

1. **Database Optimization**

   - Indexed queries on frequently accessed fields
   - Pagination for large datasets
   - Soft deletes to avoid hard deletions
   - Connection pooling via Prisma

2. **Caching Strategy**

   - Vector embeddings cached in Qdrant
   - In-memory fallbacks for development

3. **Async Processing**

   - Non-blocking I/O operations
   - Streaming responses for large outputs
   - Background job support for long-running tasks

4. **Error Handling**
   - Comprehensive error classes
   - Graceful degradation
   - Detailed logging with Pino
   - User-friendly error messages

---

## 🎯 Use Cases

### 1. Rapid Prototyping

Developers can quickly generate complete system architectures to kickstart new projects without spending hours on design.

### 2. Code Quality Audits

Teams can automatically analyze repositories to identify technical debt, security vulnerabilities, and improvement opportunities.

### 3. Codebase Onboarding

New team members can use RAG to quickly understand large codebases by asking natural language questions.

### 4. Documentation Generation

Automatically generate comprehensive READMEs and technical documentation from existing code.

### 5. AI-Assisted Development

Use the conversation interface to get AI assistance for architecture decisions, code reviews, and technical problem-solving.

---

## 📝 Summary

**DevPilot AI** is a production-ready SaaS platform that combines the power of Google Gemini AI with modern development tools to accelerate software development workflows. It provides:

✅ **AI Architecture Generation** - Turn ideas into complete system designs  
✅ **Intelligent Code Analysis** - Automated quality and security audits  
✅ **Smart Codebase Search** - RAG-powered code understanding  
✅ **Conversation Management** - Claude-like AI chat interface  
✅ **Enterprise-Ready** - Secure, scalable, and production-tested

The platform follows clean architecture principles, uses industry-standard technologies, and provides a comprehensive API for integration with frontend applications or third-party services.
