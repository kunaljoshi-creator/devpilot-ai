# DevPilot AI - Wireframes & Screen Layouts

## 1. Landing Page (Hero Section)

```
┌─────────────────────────────────────────────────────────────┐
│ [Logo] DevPilot AI                    [Sign In]            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│              [✨ Powered by Gemini 2.5 Flash]               │
│                                                              │
│         Build full software systems                         │
│              with one prompt.                               │
│                                                              │
│    DevPilot AI generates architecture, backend code,        │
│    diagrams, and analyzes GitHub repos with RAG-powered     │
│    intelligence.                                            │
│                                                              │
│    ┌──────────────────────────────────────────────────┐   │
│    │ Describe your system architecture...    [Generate]│   │
│    └──────────────────────────────────────────────────┘   │
│                                                              │
│    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│    │ [</>]        │  │ [Git]        │  │ [💬]         │   │
│    │ Architecture │  │ Repo         │  │ Code         │   │
│    │ Generation   │  │ Intelligence │  │ Automation   │   │
│    │              │  │              │  │              │   │
│    │ Generate...  │  │ Analyze...   │  │ Ask questions│   │
│    └──────────────┘  └──────────────┘  └──────────────┘   │
│                                                              │
│              [Build Now]  [Try Demo]                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Dashboard (Main App UI)

```
┌───┬─────────────────────────────────────────────────────────┐
│[H]│ DevPilot AI    [✨ 1,234 Credits] [🌙] [👤]            │
├───┼─────────────────────────────────────────────────────────┤
│[C]│                                                          │
│[G]│  Generate Architecture                                  │
│[R]│  Describe your system and let AI build...               │
│[M]│                                                          │
│[P]│  ┌────────────────────────────────────────────────┐    │
│[S]│  │                                                │    │
│   │  │  E.g., Build a microservices e-commerce...    │    │
│   │  │                                                │    │
│   │  │                                                │    │
│   │  └────────────────────────────────────────────────┘    │
│   │                                                          │
│   │  [Generate Architecture]                                 │
│   │                                                          │
│   │  ┌────────────────────────────────────────────────┐    │
│   │  │ [Network] System Architecture          [▼]     │    │
│   │  │ ─────────────────────────────────────────────── │    │
│   │  │ • User Service - Authentication                 │    │
│   │  │ • Product Service - Catalog                     │    │
│   │  └────────────────────────────────────────────────┘    │
│   │                                                          │
│   │  ┌────────────────────────────────────────────────┐    │
│   │  │ [Route] API Routes                      [▼]     │    │
│   │  └────────────────────────────────────────────────┘    │
│   │                                                          │
│   │  ┌────────────────────────────────────────────────┐    │
│   │  │ [Database] Database Schema              [▼]     │    │
│   │  └────────────────────────────────────────────────┘    │
│   │                                                          │
└───┴─────────────────────────────────────────────────────────┘
```

**Sidebar Icons:**
- H = Home
- C = Code (Generate Architecture)
- G = Git Branch (Repo Analyzer)
- R = RAG Q&A
- M = Message Square
- P = Projects
- S = Settings

---

## 3. Repo Analyzer Screen

```
┌─────────────────────────────────────────────────────────────┐
│ [←] Repo Analyzer                                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Analyze GitHub Repository                                   │
│  Get AI-powered insights on your codebase                    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ GitHub Repository URL                                │  │
│  │ [🔗] https://github.com/username/repo                │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  [Show Private Repo Access (Optional)]                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ GitHub Personal Access Token                         │  │
│  │ [👁] ghp_xxxxxxxxxxxx                                │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  [Analyze Repository]                                        │
│                                                              │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ [📄] Repo Structure  │  │ [📄] File Summaries  │        │
│  │ ──────────────────── │  │ ─────────────────── │        │
│  │ 📁 src/              │  │ src/index.ts         │        │
│  │   📁 components/     │  │ Main entry point...  │        │
│  │   📄 index.ts        │  │                      │        │
│  └──────────────────────┘  └──────────────────────┘        │
│                                                              │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ [⚠️] Detected Issues │  │ [⚠️] Code Smells     │        │
│  │ ──────────────────── │  │ ─────────────────── │        │
│  │ Security: Hardcoded  │  │ Long Method         │        │
│  │ API Key              │  │ processOrder() 150+ │        │
│  └──────────────────────┘  └──────────────────────┘        │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ [📝] Commits with AI Summaries                       │  │
│  │ ─────────────────────────────────────────────────── │  │
│  │ Commit    AI Summary              Date              │  │
│  │ a3f2b1c   Added user auth...      2 days ago       │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│                                                      [💬]   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. RAG Code Q&A Screen

```
┌──────────────────┬──────────────────────────┬──────────────┐
│ Quick Suggestions│ RAG Code Q&A            │ Code         │
│                  │ Ask questions about...   │ References   │
├──────────────────┼──────────────────────────┼──────────────┤
│                  │                          │              │
│ [Explain auth]   │  ┌────────────────────┐ │ [FileCode]   │
│ [Find memory]    │  │ Hello! I can help  │ │ src/auth/    │
│ [Summarize]      │  │ you understand...  │ │ middleware.ts│
│ [Show error]     │  └────────────────────┘ │ Lines: 12-45 │
│ [Analyze perf]   │                          │              │
│                  │  ┌────────────────────┐ │ [FileCode]   │
│ Tips:            │  │ Explain auth flow  │ │ src/auth/    │
│ • Ask specific   │  └────────────────────┘ │ jwt.ts       │
│ • Reference      │                          │ Lines: 8-20 │
│   file paths     │  ┌────────────────────┐ │              │
│ • Request code   │  │ Based on your      │ │              │
│   examples       │  │ codebase...        │ │              │
│                  │  │                    │ │              │
│                  │  │ Referenced Files:  │ │              │
│                  │  │ • src/auth/...     │ │              │
│                  │  └────────────────────┘ │              │
│                  │                          │              │
│                  │ ┌────────────────────┐ │              │
│                  │ │ Ask a question...  │ │ [Send]       │
│                  │ └────────────────────┘ │              │
│                  │                          │              │
└──────────────────┴──────────────────────────┴──────────────┘
```

---

## 5. Settings Page

```
┌─────────────────────────────────────────────────────────────┐
│ [←] Settings                                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ [🔑] API Keys                                       │   │
│  │ Manage your API keys for different services         │   │
│  │ ─────────────────────────────────────────────────── │   │
│  │ OpenAI API Key                                      │   │
│  │ [👁] sk-...                                         │   │
│  │                                                      │   │
│  │ GitHub Personal Access Token                        │   │
│  │ [👁] ghp_...                                         │   │
│  │                                                      │   │
│  │ Anthropic API Key                                    │   │
│  │ [👁] sk-ant-...                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ [🧠] AI Model                                        │   │
│  │ Choose your preferred AI model                       │   │
│  │ ─────────────────────────────────────────────────── │   │
│  │ (●) gpt-4                    [Active]               │   │
│  │ ( ) gpt-3.5-turbo                                    │   │
│  │ ( ) claude-3.5-sonnet                                 │   │
│  │ ( ) claude-3-opus                                     │   │
│  │ ( ) llama-3                                           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ [🌙] Theme                                            │   │
│  │ Customize your appearance                            │   │
│  │ ─────────────────────────────────────────────────── │   │
│  │ Dark Mode                              [Toggle]      │   │
│  │ Use dark theme interface                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ [👤] Account                                          │   │
│  │ Manage your account and billing                      │   │
│  │ ─────────────────────────────────────────────────── │   │
│  │ Email: user@example.com              [Change]        │   │
│  │ Plan: Pro - $29/month                [Manage]        │   │
│  │ Payment: •••• 4242                   [Update]       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│                                          [💾 Save Settings] │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Hierarchy

### Landing Page
```
LandingPage
├── Header
│   ├── Logo
│   └── SignInButton
├── HeroSection
│   ├── Badge
│   ├── Headline
│   ├── Subheading
│   └── PromptBox
├── FeatureCards
│   ├── ArchitectureCard
│   ├── RepoIntelligenceCard
│   └── CodeAutomationCard
└── CTAs
    ├── BuildNowButton
    └── TryDemoButton
```

### Dashboard
```
Dashboard
├── Sidebar
│   └── NavIcons[]
├── TopBar
│   ├── Logo
│   ├── Credits
│   ├── ThemeToggle
│   └── UserProfile
└── Workspace
    ├── PromptMode
    │   ├── Textarea
    │   └── GenerateButton
    └── OutputMode
        └── CollapsibleSections[]
```

### Repo Analyzer
```
RepoAnalyzer
├── Header
├── InputForm
│   ├── URLInput
│   └── TokenInput
└── Results
    ├── StatusPanels[]
    └── FloatingChat
```

### RAG Q&A
```
RAGQA
├── SuggestionsSidebar
├── ChatArea
│   ├── Messages[]
│   └── Input
└── ReferencesSidebar
```

### Settings
```
Settings
├── Header
└── Sections[]
    ├── APIKeys
    ├── ModelSelector
    ├── ThemeControl
    └── AccountBilling
```

---

## Responsive Breakpoints

### Mobile (< 768px)
- Sidebar becomes bottom navigation
- Single column layouts
- Stacked cards
- Full-width inputs

### Tablet (768px - 1024px)
- Sidebar remains visible
- Two-column grids
- Adjusted spacing

### Desktop (> 1024px)
- Full sidebar
- Multi-column layouts
- Hover effects enabled
- Optimal spacing

