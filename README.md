# 🚀 DevPilotAI

<div align="center">

![DevPilotAI Banner](https://img.shields.io/badge/DevPilotAI-AI%20Powered%20Development%20Assistant-00E8FF?style=for-the-badge&logo=robot&logoColor=white)

**Your AI-Powered Development Companion**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![LangChain](https://img.shields.io/badge/LangChain-121212?style=flat-square&logo=chainlink&logoColor=white)](https://js.langchain.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

[Features](#-features) • [Demo](#-demo) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Contributing](#-contributing)

</div>

---

## 📖 About

**DevPilotAI** is a production-ready, AI-powered development assistant that revolutionizes the software development lifecycle. Built with cutting-edge technologies like Google Gemini AI and LangChain, it helps developers:

- 🏗️ **Generate Complete Architectures** - Transform ideas into full system designs with API routes, database schemas, and code templates
- 🔍 **Analyze Repositories** - Deep-dive into codebases to find bugs, security issues, and code smells
- 💬 **Query Code with RAG** - Ask questions about your codebase and get context-aware answers
- 📊 **Visualize Systems** - Auto-generate Mermaid diagrams for architecture visualization
- 📝 **Auto-Generate Documentation** - Create comprehensive READMEs and technical docs

---

## ✨ Features

### 🎯 Architecture Generation
- **Natural Language to Architecture**: Describe your system in plain English, get complete architecture designs
- **Comprehensive Output**: System architecture, API routes, database schemas, Mermaid diagrams, file structures, and code templates
- **Real-time Streaming**: Watch your architecture being generated in real-time
- **Export Options**: Download as Markdown or JSON

### 🔬 Repository Analysis
- **GitHub Integration**: Analyze any public or private repository
- **AI-Powered Insights**: Detect bugs, security vulnerabilities, performance issues, and code smells
- **Auto-Documentation**: Generate professional README files automatically
- **Code Quality Metrics**: Get complexity scores and improvement suggestions

### 🧠 RAG-Powered Q&A
- **Semantic Code Search**: Ask questions about your codebase in natural language
- **Context-Aware Answers**: Get answers backed by actual code references
- **Vector Search**: Powered by Qdrant for lightning-fast semantic search
- **Code References**: See exact file paths, line numbers, and code snippets

### 🎨 Modern UI/UX
- **Dark Mode First**: Beautiful, modern dark theme with glassmorphism
- **Neon Accents**: Eye-catching cyan and purple highlights
- **Smooth Animations**: Micro-interactions and smooth transitions
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

---

## 🎬 Demo

### Architecture Generation
```
Input: "Build a REST API for a blog platform with user authentication"

Output:
✅ Complete system architecture
✅ 15+ API endpoints with request/response schemas
✅ Database schema with 5 tables and relationships
✅ 4 Mermaid diagrams (flowchart, ER, sequence, class)
✅ Project file structure
✅ Backend code templates
```

### Repository Analysis
```
Input: https://github.com/username/repository

Output:
✅ Repository structure tree
✅ File-by-file summaries
✅ 23 detected issues (bugs, security, performance)
✅ 15 improvement suggestions
✅ Auto-generated README
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ or Bun
- **Google Gemini API Key** ([Get one here](https://makersuite.google.com/app/apikey))
- **MongoDB** (optional, falls back to in-memory)
- **Qdrant** (optional, falls back to in-memory)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/devpilot-ai.git
cd devpilot-ai
```

2. **Set up the Backend**
```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_api_key_here
```

3. **Set up the Frontend**
```bash
cd ../frontend
npm install

# Create .env.local file (optional)
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

4. **Start the Development Servers**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

5. **Open your browser**
```
Navigate to http://localhost:3000
```

🎉 **You're ready to go!**

---

## 🔧 Configuration

### Environment Variables

#### Backend (`.env`)
```env
# Required
GEMINI_API_KEY=your_gemini_api_key_here

# Optional
PORT=3001
NODE_ENV=development
GEMINI_MODEL=gemini-1.5-flash
MONGODB_URI=mongodb://localhost:27017/devpilot_ai
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your_qdrant_api_key
GITHUB_TOKEN=your_github_token
```

#### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Optional Services

#### MongoDB (for persistent project storage)
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or install locally
brew install mongodb-community
brew services start mongodb-community
```

#### Qdrant (for persistent vector storage)
```bash
# Using Docker
docker run -p 6333:6333 qdrant/qdrant

# Or use Qdrant Cloud
# Sign up at https://cloud.qdrant.io/
```

---

## 📚 Documentation

### Project Structure
```
devpilot-ai/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── server.ts       # Main server
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utilities
│   │   ├── middleware/     # Express middleware
│   │   ├── db/             # Database layer
│   │   ├── rag/            # RAG implementation
│   │   └── types/          # TypeScript types
│   └── package.json
│
├── frontend/               # Next.js frontend
│   ├── app/
│   │   ├── dashboard/      # Architecture generator
│   │   ├── repo-analyzer/  # Repository analyzer
│   │   ├── rag-qa/         # RAG Q&A interface
│   │   └── settings/       # Settings page
│   ├── components/         # React components
│   ├── lib/                # API integration
│   └── package.json
│
├── KNOWLEDGE_BASE.md       # Comprehensive project documentation
└── README.md               # This file
```

### API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:3001/docs
- **Health Check**: http://localhost:3001/health

### Key Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/architecture/generate` | POST | Generate system architecture |
| `/api/architecture/generate-stream` | POST | Generate with streaming (SSE) |
| `/api/repo/analyze` | POST | Analyze GitHub repository |
| `/api/rag/index` | POST | Index codebase for RAG |
| `/api/rag/query` | POST | Query indexed codebase |
| `/api/rag/query-stream` | POST | Query with streaming (SSE) |
| `/api/projects/*` | CRUD | Project management |

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.3+
- **Framework**: Express.js 4.18+
- **AI/ML**: Google Gemini AI, LangChain 0.3+
- **Vector DB**: Qdrant 1.9+
- **Database**: MongoDB 6.3+
- **Testing**: Jest 29.7+
- **Security**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.3+
- **UI Library**: React 18.2+
- **Styling**: Tailwind CSS 3.3+
- **Animations**: Framer Motion 10.16+
- **Diagrams**: Mermaid 11.12+
- **Code Highlighting**: react-syntax-highlighter

---

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Linting
```bash
# Backend
cd backend
npm run lint

# Frontend
cd frontend
npm run lint
```

---

## 🚢 Deployment

### Docker Deployment

**Backend Dockerfile:**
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

**Frontend Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Production Checklist
- ✅ Set `NODE_ENV=production`
- ✅ Configure all environment variables
- ✅ Set up MongoDB and Qdrant (or use cloud services)
- ✅ Enable HTTPS with reverse proxy (nginx)
- ✅ Configure CORS for your domain
- ✅ Set up monitoring and logging
- ✅ Configure rate limiting


### Development Guidelines
- Write TypeScript with strict mode
- Add tests for new features
- Follow existing code style
- Update documentation as needed
- Keep commits atomic and well-described

---

## 🐛 Known Issues

### Mermaid Diagrams
- **Issue**: Diagrams may occasionally fail to generate
- **Fix**: Fallback diagram is provided automatically
- **Details**: See [MERMAID_FIX.md](./MERMAID_FIX.md)

### RAG Index Persistence
- **Issue**: In-memory indexes lost on server restart
- **Solution**: Use Qdrant for persistent storage
- **Details**: See [RAG_INDEX_FIX.md](./RAG_INDEX_FIX.md)

---

## 🗺️ Roadmap

### Upcoming Features
- [ ] Multi-repository RAG indexing
- [ ] Real-time collaboration
- [ ] Architecture templates library
- [ ] Email assistant integration
- [ ] Advanced analytics dashboard
- [ ] Keyboard shortcuts
- [ ] Project version control
- [ ] Team workspace support


## 🙏 Acknowledgments

- **Google Gemini AI** - Powerful language model
- **LangChain** - RAG orchestration framework
- **Qdrant** - Vector database for semantic search
- **Next.js** - React framework
- **Tailwind CSS** - Utility-first CSS framework

Design inspired by: OpenAI, Vercel, Notion, Linear, and Raycast

---

## 🌟 Star History

If you find DevPilotAI useful, please consider giving it a star ⭐

---

<div align="center">

**Built with ❤️ for developers by Kunal Dev..**

[⬆ Back to Top](#-devpilotai)

</div>
