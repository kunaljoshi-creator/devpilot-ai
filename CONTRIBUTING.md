# Contributing to DevPilotAI

First off, thank you for considering contributing to DevPilotAI! 🎉

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)
- [Commit Messages](#commit-messages)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to providing a welcoming and inclusive environment. Please be respectful and constructive in all interactions.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the issue
- **Expected behavior** vs actual behavior
- **Screenshots** if applicable
- **Environment details** (OS, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear title and description**
- **Use case** - why is this enhancement useful?
- **Possible implementation** approach
- **Examples** from other projects (if applicable)

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. Ensure the test suite passes
4. Make sure your code lints
5. Update documentation as needed
6. Issue the pull request!

## Development Setup

1. **Fork and clone the repository**
```bash
git clone https://github.com/your-username/devpilot-ai.git
cd devpilot-ai
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Set up environment variables**
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env and add your API keys

# Frontend
cd ../frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

4. **Run development servers**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## Pull Request Process

1. **Create a feature branch**
```bash
git checkout -b feature/your-feature-name
```

2. **Make your changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Update tests as needed

3. **Test your changes**
```bash
# Backend tests
cd backend
npm test

# Linting
npm run lint
```

4. **Commit your changes**
```bash
git add .
git commit -m "feat: add amazing feature"
```

5. **Push to your fork**
```bash
git push origin feature/your-feature-name
```

6. **Create Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your branch
   - Fill in the PR template
   - Submit!

## Style Guidelines

### TypeScript

- Use **TypeScript strict mode**
- Define types for all function parameters and return values
- Avoid `any` type - use `unknown` or proper types
- Use interfaces for object shapes
- Use enums for fixed sets of values

**Example:**
```typescript
// Good
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  // implementation
}

// Bad
function getUser(id: any): any {
  // implementation
}
```

### Code Style

- Use **2 spaces** for indentation
- Use **single quotes** for strings
- Add **semicolons** at end of statements
- Use **camelCase** for variables and functions
- Use **PascalCase** for classes and components
- Use **UPPER_CASE** for constants

### React/Next.js

- Use **functional components** with hooks
- Use **TypeScript** for all components
- Keep components **small and focused**
- Extract reusable logic into custom hooks
- Use **proper prop types**

**Example:**
```typescript
// Good
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function Button({ label, onClick, disabled = false }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}

// Bad
export function Button(props: any) {
  return <button onClick={props.onClick}>{props.label}</button>;
}
```

### File Organization

- One component per file
- Group related files in directories
- Use index files for clean imports
- Keep test files next to source files

```
components/
├── ui/
│   ├── Button.tsx
│   ├── Button.test.tsx
│   ├── Card.tsx
│   └── index.ts
```

## Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples
```bash
feat(architecture): add streaming support for architecture generation

fix(rag): resolve index persistence issue on page refresh

docs(readme): update installation instructions

refactor(services): extract common LLM logic into base service

test(chunker): add tests for edge cases
```

## Testing Guidelines

### Backend Tests

- Write tests for all new features
- Aim for >80% code coverage
- Test edge cases and error scenarios
- Use descriptive test names

**Example:**
```typescript
describe('chunker', () => {
  it('should split text into chunks of specified size', () => {
    const text = 'a'.repeat(1000);
    const chunks = chunkText(text, 100, 10);
    expect(chunks).toHaveLength(10);
    expect(chunks[0].length).toBe(100);
  });

  it('should handle empty text', () => {
    const chunks = chunkText('', 100, 10);
    expect(chunks).toHaveLength(0);
  });
});
```

### Frontend Tests

- Test user interactions
- Test component rendering
- Test error states
- Test loading states

## Documentation

- Update README.md for user-facing changes
- Update KNOWLEDGE_BASE.md for architectural changes
- Add JSDoc comments for complex functions
- Update API documentation in Swagger

## Questions?

Feel free to:
- Open an issue for questions
- Start a discussion in GitHub Discussions
- Reach out to maintainers

Thank you for contributing! 🚀
