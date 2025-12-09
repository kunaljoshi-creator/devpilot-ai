# Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
Devpilot_AI/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Landing page
│   ├── dashboard/          # Main dashboard
│   ├── repo-analyzer/      # Repository analysis
│   ├── rag-qa/             # RAG Q&A interface
│   ├── settings/           # Settings page
│   └── globals.css         # Global styles
├── components/             # Reusable components
│   └── ui/                 # UI component library
├── docs/                   # Documentation
│   ├── UX_FLOW.md          # User experience flow
│   ├── COMPONENT_LIBRARY.md # Component documentation
│   └── WIREFRAMES.md       # Wireframe layouts
└── package.json            # Dependencies
```

## Available Routes

- `/` - Landing page
- `/dashboard` - Main application dashboard
- `/repo-analyzer` - GitHub repository analyzer
- `/rag-qa` - RAG-powered code Q&A
- `/settings` - Settings and configuration

## Key Features Implemented

✅ **Landing Page**
- Hero section with gradient text
- AI prompt input box
- Three feature highlight cards
- Call-to-action buttons

✅ **Dashboard**
- Sidebar navigation
- Top bar with credits and user profile
- Prompt mode for architecture generation
- Output mode with collapsible sections

✅ **Repo Analyzer**
- GitHub URL input
- Private repo token support
- Status panels for analysis results
- Floating RAG chat bubble

✅ **RAG Q&A**
- Chat-style interface
- Quick suggestions sidebar
- Code references sidebar
- File path chips

✅ **Settings**
- API key management
- AI model selector
- Theme control
- Account & billing

## Design System

### Colors
- **Neon Cyan**: `#00E8FF` - Primary actions
- **Neon Purple**: `#9D6CFF` - Secondary actions
- **Dark Background**: `#0A0E27` - Main background

### Effects
- **Glassmorphism**: Frosted glass with backdrop blur
- **Neon Glow**: Subtle shadow effects on hover
- **Smooth Animations**: Framer Motion for interactions

## Customization

### Change Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  neon: {
    cyan: '#00E8FF',    // Change primary color
    purple: '#9D6CFF',  // Change secondary color
  }
}
```

### Add New Pages
1. Create new file in `app/` directory
2. Export default component
3. Add navigation link in sidebar

### Modify Components
Components are in `components/ui/` directory. Each component is self-contained and can be customized.

## Next Steps

1. **Connect Backend**: Add API routes in `app/api/`
2. **Add Authentication**: Implement user authentication
3. **Integrate AI**: Connect to OpenAI/Anthropic APIs
4. **Add Database**: Set up database for user data
5. **Deploy**: Deploy to Vercel or your preferred platform

## Troubleshooting

### TypeScript Errors
If you see TypeScript errors, make sure dependencies are installed:
```bash
npm install
```

### Styling Issues
Ensure Tailwind CSS is properly configured. Check `tailwind.config.js` and `postcss.config.js`.

### Build Errors
Clear Next.js cache:
```bash
rm -rf .next
npm run build
```

## Documentation

- **UX Flow**: See `docs/UX_FLOW.md`
- **Components**: See `docs/COMPONENT_LIBRARY.md`
- **Wireframes**: See `docs/WIREFRAMES.md`

## Support

For issues or questions, refer to the documentation files in the `docs/` directory.

