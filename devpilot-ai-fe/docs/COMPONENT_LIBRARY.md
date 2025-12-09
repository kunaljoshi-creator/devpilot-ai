# DevPilot AI - Component Library

## Design System Overview

### Color Palette

**Primary Colors:**
- Neon Cyan: `#00E8FF` - Primary actions, highlights
- Neon Purple: `#9D6CFF` - Secondary actions, accents

**Background Colors:**
- Dark BG: `#0A0E27` - Main background
- Dark Surface: `#131629` - Secondary surfaces
- Dark Card: `#1A1F3A` - Card backgrounds

**Text Colors:**
- Primary: `#FFFFFF` - Main text
- Secondary: `rgba(255, 255, 255, 0.7)` - Secondary text
- Tertiary: `rgba(255, 255, 255, 0.4)` - Placeholder text

### Typography

**Font Family:**
- System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`

**Font Sizes:**
- Hero: `text-6xl` to `text-7xl` (60px - 72px)
- H1: `text-3xl` (30px)
- H2: `text-2xl` (24px)
- H3: `text-xl` (20px)
- Body: `text-base` (16px)
- Small: `text-sm` (14px)
- XS: `text-xs` (12px)

### Spacing

- Base unit: 4px
- Common spacing: 2, 4, 6, 8, 12, 16, 20, 24, 32, 48, 64

### Border Radius

- Small: `rounded-lg` (8px)
- Medium: `rounded-xl` (12px)
- Large: `rounded-2xl` (16px)
- Full: `rounded-full` (9999px)

---

## Core Components

### Button

**Variants:**
- `primary`: Gradient background (cyan to purple)
- `secondary`: Border with transparent background
- `ghost`: Text-only with hover state

**Sizes:**
- `sm`: Small (px-4 py-2)
- `md`: Medium (px-6 py-3)
- `lg`: Large (px-8 py-4)

**Props:**
```typescript
interface ButtonProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  className?: string
  disabled?: boolean
}
```

**Usage:**
```tsx
<Button variant="primary" size="md" onClick={handleClick}>
  Generate
</Button>
```

---

### Card

**Variants:**
- Default: Glass effect with border
- Hover: Optional lift and scale animation
- Glow: Optional neon glow (cyan or purple)

**Props:**
```typescript
interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: 'cyan' | 'purple' | 'none'
}
```

**Usage:**
```tsx
<Card hover glow="cyan">
  <h3>Feature Title</h3>
  <p>Description</p>
</Card>
```

---

### Input

**Features:**
- Glass effect background
- Optional icon
- Focus state with cyan border
- Error state support

**Props:**
```typescript
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}
```

**Usage:**
```tsx
<Input
  label="Email"
  icon={<Mail />}
  placeholder="Enter your email"
  error={errors.email}
/>
```

---

### CodeBlock

**Features:**
- Syntax highlighting ready
- Copy to clipboard
- Scrollable for long code
- Dark background

**Props:**
```typescript
interface CodeBlockProps {
  code: string
  language?: string
}
```

**Usage:**
```tsx
<CodeBlock
  code={codeString}
  language="typescript"
/>
```

---

## Layout Components

### Sidebar Navigation

**Structure:**
- Fixed width: 80px (w-20)
- Icon-only navigation
- Tooltip on hover
- Active state indicator

**Icons:**
- Home
- Generate Architecture
- Repo Analyzer
- RAG Q&A
- Projects
- Settings

---

### Top Bar

**Components:**
- Logo/Brand name
- Credits display
- Theme toggle
- User profile

**Styling:**
- Glass effect background
- Border bottom
- Fixed height: ~64px

---

### Status Panel

**Structure:**
- Header with icon and title
- Content area
- Glass effect container

**Usage:**
```tsx
<StatusPanel title="Repo Structure" icon={<FileText />}>
  <RepoTree />
</StatusPanel>
```

---

## Specialized Components

### Collapsible Section

**Features:**
- Expand/collapse animation
- Chevron indicator
- Smooth transitions

**Props:**
```typescript
interface CollapsibleSectionProps {
  icon: React.ReactNode
  title: string
  isExpanded: boolean
  onToggle: () => void
  children: React.ReactNode
}
```

---

### RAG Chat Bubble

**Features:**
- Floating button
- Expandable chat interface
- Message history
- Input with send button

**States:**
- Minimized: Floating button
- Expanded: Full chat window

---

### Feature Card

**Structure:**
- Icon in colored container
- Title
- Description
- Hover effects

**Variants:**
- Cyan glow
- Purple glow

---

## Animation Patterns

### Hover Effects

**Button:**
- Scale: 1.05x
- Shadow glow
- Border color change

**Card:**
- Translate Y: -2px
- Scale: 1.02x
- Border glow

**Icon:**
- Color brightens
- Scale: 1.1x

### Transitions

**Default:**
- Duration: 200ms
- Easing: ease

**Smooth:**
- Duration: 300ms
- Easing: ease-in-out

### Keyframe Animations

**Sparkle:**
- Pulse effect for AI indicators
- 2s duration, infinite

**Glow:**
- Alternating shadow intensity
- 2s duration, infinite

**Float:**
- Vertical movement
- 3s duration, infinite

---

## Glassmorphism Effects

### Glass (Light)
```css
background: rgba(26, 31, 58, 0.7);
backdrop-filter: blur(10px);
border: 1px solid rgba(255, 255, 255, 0.1);
```

### Glass Strong (Heavy)
```css
background: rgba(26, 31, 58, 0.9);
backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.15);
```

---

## Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

---

## Accessibility

### Keyboard Navigation
- Tab through interactive elements
- Enter to submit
- Escape to close

### Focus States
- Cyan border on focus
- Visible outline
- High contrast

### Screen Readers
- Semantic HTML
- ARIA labels
- Alt text for icons

---

## Usage Guidelines

1. **Consistency**: Use components from the library
2. **Spacing**: Follow the spacing scale
3. **Colors**: Use design system colors only
4. **Typography**: Stick to defined font sizes
5. **Animations**: Use predefined animation patterns
6. **Accessibility**: Always include proper labels and focus states

---

## Customization

### Theme Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  neon: {
    cyan: '#00E8FF',
    purple: '#9D6CFF',
  }
}
```

### Animations
Edit `tailwind.config.js` keyframes section

### Global Styles
Edit `app/globals.css` for custom utilities

