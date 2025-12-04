# DevPilot AI - UX Flow Documentation

## User Journey Map

### 1. Landing Page → Dashboard

**Entry Point**: User lands on homepage
- **Action**: User sees hero section with prompt box
- **Options**:
  - Enter prompt directly (if logged in)
  - Click "Build Now" → Redirects to Dashboard
  - Click "Try Demo" → Opens Dashboard with demo mode
  - Click "Sign In" → Authentication flow

**Key Interactions**:
- Prompt box has sparkle animation
- Feature cards have hover glow effects
- CTA buttons have ripple effect on click

---

### 2. Dashboard - Architecture Generation

**Flow**:
1. User navigates to Dashboard
2. Sees prompt mode by default
3. Enters system description
4. Clicks "Generate Architecture"
5. Transitions to output mode with collapsible sections

**Output Sections** (in order):
- System Architecture (expanded by default)
- API Routes (expanded by default)
- Database Schema (expanded by default)
- Mermaid Diagrams (collapsed by default)
- Generated Backend Code (collapsed by default)

**Interactions**:
- Click section header to expand/collapse
- Smooth animations on state changes
- Code blocks are copyable

---

### 3. Dashboard → Repo Analyzer

**Navigation**: Click "Repo Analyzer" icon in sidebar

**Flow**:
1. User enters GitHub URL
2. Optionally adds private repo token
3. Clicks "Analyze Repository"
4. Status panels populate with:
   - Repo Structure Tree
   - File Summaries
   - Detected Issues
   - Code Smells
   - Commits with AI Summaries
   - Auto-generated README

**Floating Chat**:
- Appears after analysis completes
- Floating button in bottom-right
- Expands to full chat interface
- Can be minimized/closed

---

### 4. Dashboard → RAG Q&A

**Navigation**: Click "RAG Q&A" icon in sidebar

**Flow**:
1. User sees chat interface
2. Left sidebar shows quick suggestions
3. User can:
   - Click suggestion → Auto-fills input
   - Type custom question
   - Press Enter or click Send
4. AI responds with:
   - Answer text
   - Code references (if applicable)
5. Right sidebar shows code references:
   - File paths
   - Line numbers
   - Code snippets
   - Clickable to navigate

**Interactions**:
- Suggestions have hover effects
- Messages animate in
- Code references highlight on hover

---

### 5. Dashboard → Settings

**Navigation**: Click "Settings" icon in sidebar

**Sections**:
1. **API Keys**
   - Toggle visibility (eye icon)
   - Save changes
   
2. **AI Model**
   - Radio button selection
   - Active model highlighted
   
3. **Theme**
   - Toggle dark/light mode
   - Smooth transition
   
4. **Account & Billing**
   - View current plan
   - Update payment method
   - Change email

**Interactions**:
- All inputs have focus states
- Save button shows confirmation
- Smooth transitions between states

---

## Component Interaction Patterns

### Micro-interactions

1. **Button Hover**:
   - Scale: 1.05x
   - Glow effect on primary buttons
   - Border color change on secondary

2. **Card Hover**:
   - Lift: -2px translateY
   - Scale: 1.02x
   - Border glow (cyan or purple)

3. **Input Focus**:
   - Border color: #00E8FF
   - Smooth transition

4. **Icon Hover**:
   - Color brightens
   - Slight scale increase

5. **Ripple Effect**:
   - On button click
   - Expanding circle animation

---

## Navigation Flow

```
Landing Page
    ↓
Dashboard (Home)
    ├─→ Generate Architecture
    ├─→ Repo Analyzer
    │   └─→ RAG Chat (floating)
    ├─→ RAG Q&A
    ├─→ Projects
    └─→ Settings
```

---

## State Management

### Global States:
- Theme (dark/light)
- User authentication
- Active credits
- Selected AI model

### Page-Specific States:
- **Dashboard**: Prompt text, output mode, expanded sections
- **Repo Analyzer**: Repo URL, token, analysis results, chat visibility
- **RAG Q&A**: Messages, selected references
- **Settings**: API keys, model selection, theme preference

---

## Responsive Breakpoints

- **Mobile**: < 768px
  - Sidebar collapses to bottom navigation
  - Single column layouts
  - Stacked cards

- **Tablet**: 768px - 1024px
  - Sidebar remains visible
  - Two-column grids

- **Desktop**: > 1024px
  - Full sidebar
  - Multi-column layouts
  - Hover effects enabled

---

## Accessibility Features

1. **Keyboard Navigation**:
   - Tab through interactive elements
   - Enter to submit forms
   - Escape to close modals

2. **Screen Readers**:
   - Semantic HTML
   - ARIA labels on icons
   - Alt text for images

3. **Color Contrast**:
   - WCAG AA compliant
   - High contrast text
   - Focus indicators

---

## Performance Optimizations

1. **Code Splitting**:
   - Route-based splitting
   - Lazy load heavy components

2. **Animations**:
   - GPU-accelerated transforms
   - Will-change hints
   - Reduced motion support

3. **Images**:
   - Next.js Image optimization
   - Lazy loading
   - WebP format

---

## Error States

1. **API Errors**:
   - Toast notifications
   - Inline error messages
   - Retry buttons

2. **Validation Errors**:
   - Real-time feedback
   - Highlighted inputs
   - Clear error messages

3. **Empty States**:
   - Helpful illustrations
   - Action suggestions
   - Clear CTAs

