# DevPilot AI - World-Class SaaS UI

A premium, futuristic AI-powered development assistant UI built with Next.js, React, and Tailwind CSS.

## Features

### 🎨 Design System
- **Dark Mode First**: Clean, modern dark theme
- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Neon Highlights**: Cyan (#00E8FF) and Purple (#9D6CFF) accents
- **Micro-interactions**: Hover glows, button ripples, smooth animations
- **Developer-Centric**: Inspired by OpenAI, Vercel, Notion, Linear, and Raycast

### 📱 Screens

1. **Landing Page**
   - Hero section with gradient headline
   - AI-powered prompt input
   - Three feature highlight cards
   - Call-to-action buttons

2. **Dashboard**
   - Sidebar navigation
   - Top bar with user profile and credits
   - Prompt mode for architecture generation
   - Output mode with collapsible sections:
     - System Architecture
     - API Routes
     - Database Schema
     - Mermaid Diagrams
     - Generated Backend Code

3. **Repo Analyzer**
   - GitHub URL input
   - Private repo token support
   - Status panels:
     - Repo Structure Tree
     - File Summaries
     - Detected Issues
     - Code Smells
     - Commits with AI Summaries
     - Auto-generated README
   - Floating RAG Q&A chat bubble

4. **RAG Code Q&A**
   - Chat-style interface
   - Left sidebar with quick suggestions
   - Right sidebar with code references
   - File path chips and code snippets

5. **Settings**
   - API key management (OpenAI, GitHub, Anthropic)
   - AI model selector
   - Theme control
   - Account & billing management

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend server running (see backend/README.md)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and set NEXT_PUBLIC_API_URL to your backend URL (default: http://localhost:3001)

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Backend Connection

The frontend connects to the backend API. Make sure:

1. **Backend is running** on `http://localhost:3001` (or update `NEXT_PUBLIC_API_URL` in `.env`)
2. **CORS is configured** in the backend to allow requests from the frontend
3. **API endpoints** are accessible (check backend health at `http://localhost:3001/health`)

The frontend uses the following API endpoints:
- `/api/architecture/generate` - Generate system architecture
- `/api/repo/analyze` - Analyze GitHub repositories
- `/api/rag/index` - Index codebase for RAG
- `/api/rag/query` - Query RAG index
- `/api/projects/*` - Project management

## Project Structure

```
Devpilot_AI/
├── app/
│   ├── dashboard/       # Main dashboard (Architecture Generator)
│   ├── repo-analyzer/   # Repository analysis
│   ├── rag-qa/          # RAG Q&A interface
│   ├── settings/        # Settings page
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Landing page
├── lib/
│   └── api/            # API service layer
│       ├── config.ts   # API configuration
│       ├── architecture.ts  # Architecture API
│       ├── repo.ts     # Repo analysis API
│       ├── rag.ts      # RAG API
│       └── projects.ts # Projects API
├── components/          # Reusable components
├── public/             # Static assets
└── package.json
```

## Tech Stack

- **Next.js 14**: React framework with App Router
- **React 18**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Animations (ready for use)
- **Lucide React**: Icon library

## API Integration

The frontend is fully integrated with the backend API:

- ✅ **Architecture Generation**: Real-time architecture generation from prompts
- ✅ **Repository Analysis**: Analyze GitHub repositories with AI insights
- ✅ **RAG Q&A**: Query codebase with context-aware responses
- ✅ **Error Handling**: Comprehensive error handling and loading states
- ✅ **Type Safety**: Full TypeScript types for all API responses

## Design Principles

1. **Performance**: Lightweight, fast-loading components
2. **Accessibility**: Semantic HTML, keyboard navigation
3. **Responsiveness**: Mobile-first design approach
4. **Consistency**: Unified design system across all screens
5. **Developer Experience**: Clean code, easy to customize

## Customization

### Colors
Edit `tailwind.config.js` to customize colors:
- `neon.cyan`: #00E8FF
- `neon.purple`: #9D6CFF
- `dark.bg`: #0A0E27
- `dark.surface`: #131629
- `dark.card`: #1A1F3A

### Animations
Customize animations in `tailwind.config.js`:
- `sparkle`: Icon pulse animation
- `glow`: Neon glow effect
- `float`: Floating animation

## License

MIT

## Credits

Design inspired by:
- OpenAI
- Vercel
- Notion
- Linear
- Raycast

