# DevPilotAI Backend

Production-grade backend for DevPilotAI SaaS platform, built with TypeScript, Express, and Google Gemini AI.

## 🚀 Features

- **Architecture Generator**: Generate complete system architectures, API routes, database schemas, and code templates
- **Repository Analyzer**: Analyze GitHub repositories for bugs, code smells, security issues, and generate READMEs
- **RAG Pipeline**: Full RAG (Retrieval-Augmented Generation) implementation with vector search
- **Project Management**: Save and manage architecture and analysis results
- **Production Ready**: Rate limiting, error handling, logging, Swagger documentation

## 📋 Prerequisites

- Node.js 18+ or Bun
- MongoDB (optional, falls back to in-memory store)
- Qdrant (optional, falls back to in-memory vector store)
  - Install: `docker run -p 6333:6333 qdrant/qdrant`
  - Or use Qdrant Cloud
- Google Gemini API key

## 🛠️ Installation

1. **Clone the repository** (if not already done):
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your configuration:
   ```env
   PORT=3001
   NODE_ENV=development
   GEMINI_API_KEY=your_gemini_api_key_here  # REQUIRED - Get from https://makersuite.google.com/app/apikey
   GEMINI_MODEL=gemini-1.5-flash  # Optional: gemini-1.5-pro, gemini-pro
   MONGODB_URI=mongodb://localhost:27017/devpilot_ai
   QDRANT_URL=http://localhost:6333
   QDRANT_API_KEY=your_qdrant_api_key_here  # Optional, for Qdrant Cloud
   GITHUB_TOKEN=your_github_token_here
   ```

   **Important**: You must get a Gemini API key:
   1. Go to https://makersuite.google.com/app/apikey
   2. Sign in with your Google account
   3. Click "Create API Key"
   4. Copy the key and add it to your `.env` file as `GEMINI_API_KEY`

4. **Build the project**:
   ```bash
   npm run build
   ```

## 🏃 Running

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3001` (or the port specified in `.env`).

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3001/docs
- **Health Check**: http://localhost:3001/health

## 🔌 API Endpoints

### Architecture Generation
- `POST /api/architecture/generate` - Generate system architecture from prompt

### Repository Analysis
- `POST /api/repo/analyze` - Analyze a GitHub repository

### RAG (Retrieval-Augmented Generation)
- `POST /api/rag/index` - Index codebase for RAG
- `POST /api/rag/query` - Query indexed codebase

### Projects
- `POST /api/projects/save` - Save a project
- `GET /api/projects/list` - List all projects
- `GET /api/projects/:id` - Get a project by ID
- `PUT /api/projects/:id` - Update a project
- `DELETE /api/projects/:id` - Delete a project

## 📁 Project Structure

```
backend/
├── src/
│   ├── server.ts              # Main server file
│   ├── routes/                # API routes
│   │   ├── architecture.ts
│   │   ├── repoAnalyzer.ts
│   │   ├── rag.ts
│   │   └── projects.ts
│   ├── controllers/           # Request handlers
│   │   ├── architectureController.ts
│   │   ├── repoAnalyzerController.ts
│   │   ├── ragController.ts
│   │   └── projectsController.ts
│   ├── services/              # Business logic
│   │   ├── architectureService.ts
│   │   ├── repoService.ts
│   │   ├── ragService.ts
│   │   └── llmService.ts
│   ├── utils/                 # Utility functions
│   │   ├── cloneRepo.ts
│   │   ├── readFiles.ts
│   │   ├── chunker.ts
│   │   ├── embeddings.ts
│   │   ├── logger.ts
│   │   └── safeJSON.ts
│   ├── middleware/            # Express middleware
│   │   ├── cors.ts
│   │   ├── rateLimiter.ts
│   │   ├── errorHandler.ts
│   │   └── validator.ts
│   ├── db/                    # Database layer
│   │   └── projectStore.ts
│   ├── rag/                   # RAG implementation
│   │   └── vectorStore.ts
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   └── __tests__/             # Tests
├── package.json
├── tsconfig.json
└── README.md
```

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm run test:coverage
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `GEMINI_API_KEY` | Google Gemini API key | Required |
| `MONGODB_URI` | MongoDB connection string | Optional (uses in-memory) |
| `CHROMA_HOST` | ChromaDB host | `localhost` |
| `CHROMA_PORT` | ChromaDB port | `8000` |
| `GITHUB_TOKEN` | GitHub Personal Access Token | Optional |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## 🏗️ Architecture

The backend follows **Clean Architecture** principles:

1. **Routes** → Define API endpoints and validation
2. **Controllers** → Handle HTTP requests/responses
3. **Services** → Business logic and AI integration
4. **Utils** → Reusable utility functions
5. **Middleware** → Cross-cutting concerns (CORS, rate limiting, etc.)

## 🔐 Security

- **Helmet**: Security headers
- **CORS**: Configurable cross-origin resource sharing
- **Rate Limiting**: Prevents abuse
- **Input Validation**: Zod schema validation
- **Error Handling**: Secure error messages

## 📦 Dependencies

### Core
- `express` - Web framework
- `@google/generative-ai` - Google Gemini AI SDK
- `zod` - Schema validation
- `pino` - Logging

### Database
- `mongodb` - MongoDB driver
- `@qdrant/js-client-rest` - Qdrant vector database client

### Utilities
- `simple-git` - Git operations
- `uuid` - UUID generation
- `dotenv` - Environment variables

### Development
- `typescript` - TypeScript compiler
- `tsx` - TypeScript execution
- `jest` - Testing framework
- `supertest` - HTTP testing

## 🚀 Deployment

### Docker (Recommended)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

### Environment Setup

1. Set `NODE_ENV=production`
2. Configure all required environment variables
3. Ensure MongoDB and Qdrant are accessible (or use in-memory fallbacks)
4. Set up reverse proxy (nginx) for production

## 📝 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ for developers**

