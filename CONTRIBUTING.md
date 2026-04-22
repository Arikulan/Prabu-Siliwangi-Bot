# Contributing to Prabu-Siliwangi

Thank you for your interest in contributing to Prabu-Siliwangi! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

## Getting Started

### 1. Fork the Repository

```bash
git clone https://github.com/yourusername/Prabu-Siliwangi-Bot.git
cd Prabu-Siliwangi-Bot
```

### 2. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming convention:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation
- `refactor/` - Code refactoring
- `test/` - Tests
- `chore/` - Maintenance

### 3. Install Dependencies

```bash
npm install
npm run build
```

### 4. Make Your Changes

- Write clean, readable code
- Follow the existing code style
- Add comments for complex logic
- Update tests if applicable

## Development Workflow

### Running the Project

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Type checking
npm run typecheck

# Run tests
npm run test
```

### Project Structure

```
apps/prabu-siliwangi/          # Main Telegram bot application
├── src/
│   ├── bot/                   # Telegram gateway & UI
│   ├── jobs/                  # Scheduled workers
│   ├── modules/               # Feature modules
│   ├── app/                   # Application logic
│   ├── config/                # Configuration
│   ├── integrations/          # External services
│   └── utils/                 # Utilities

packages/                       # Reusable packages
├── ai-router/                 # AI provider routing
├── meteora/                   # Meteora DLMM integration
├── pnl-renderer/              # PnL visualization
├── shared-solana/             # Solana utilities
├── wallet-intel/              # Wallet analysis
└── shared-types/              # Shared TypeScript types
```

## Code Style

### TypeScript

- Use strict mode
- Add type annotations
- Avoid `any` type
- Use interfaces for objects
- Use enums for constants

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

// Avoid
function getUser(id: any): any {
  // implementation
}
```

### Naming Conventions

- `camelCase` for variables and functions
- `PascalCase` for classes and interfaces
- `UPPER_SNAKE_CASE` for constants
- Descriptive names (avoid `x`, `y`, `temp`)

```typescript
// Good
const maxRetries = 3;
const getUserById = (id: string) => { };
interface UserProfile { }
class DataProcessor { }

// Avoid
const mr = 3;
const get_user = (id: string) => { };
interface UP { }
class DP { }
```

### Comments

- Use comments for "why", not "what"
- Keep comments up-to-date
- Use JSDoc for public functions

```typescript
// Good
/**
 * Calculate position size based on risk tolerance
 * @param capital - Total capital in SOL
 * @param riskPct - Risk percentage (0-100)
 * @returns Position size in SOL
 */
function calculatePositionSize(capital: number, riskPct: number): number {
  // Kelly Criterion: f = (bp - q) / b
  return (capital * riskPct) / 100;
}

// Avoid
// This function calculates position size
function calcPosSize(c: number, r: number): number {
  return (c * r) / 100;
}
```

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style (formatting, missing semicolons, etc)
- `refactor` - Code refactoring
- `perf` - Performance improvement
- `test` - Adding or updating tests
- `chore` - Maintenance tasks

### Examples

```
feat(screening): add AI-powered pool screening

- Integrate OpenRouter API for pool analysis
- Add organic score calculation
- Filter pools by TVL and volume

Closes #123
```

```
fix(telegram): handle callback query timeout

- Add error handling for expired queries
- Prevent unhandled promise rejections
- Log query expiration events

Fixes #456
```

```
docs(setup): update installation instructions

- Add Helius API setup steps
- Clarify private key format requirements
- Add troubleshooting section
```

## Pull Request Process

### Before Submitting

1. **Update your branch**
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Run tests and checks**
   ```bash
   npm run build
   npm run typecheck
   npm run test
   ```

3. **Verify no console errors**
   ```bash
   npm run dev
   ```

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Closes #(issue number)

## Testing
- [ ] Tested in paper mode
- [ ] Tested with real data
- [ ] Added/updated tests

## Checklist
- [ ] Code follows style guidelines
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally
```

### PR Review

- Respond to feedback promptly
- Make requested changes in new commits
- Re-request review after changes
- Be open to suggestions

## Testing

### Writing Tests

```typescript
describe('PositionUseCase', () => {
  it('should validate position before opening', async () => {
    const useCase = createPositionUseCase(mockContext);
    const result = await useCase.validateOpenPosition(request);
    
    expect(result.valid).toBe(true);
    expect(result.reasons).toHaveLength(0);
  });

  it('should reject position with insufficient balance', async () => {
    const useCase = createPositionUseCase(mockContext);
    const result = await useCase.validateOpenPosition(invalidRequest);
    
    expect(result.valid).toBe(false);
    expect(result.reasons).toContain('Insufficient balance');
  });
});
```

### Running Tests

```bash
# Run all tests
npm run test

# Run specific test file
npm run test -- PositionUseCase.test.ts

# Run with coverage
npm run test -- --coverage
```

## Documentation

### README Updates

- Keep README.md up-to-date
- Add examples for new features
- Update architecture diagrams if needed

### Code Documentation

- Add JSDoc comments to public functions
- Document complex algorithms
- Explain non-obvious design decisions

### Changelog

Update CHANGELOG.md with:
- New features
- Bug fixes
- Breaking changes
- Deprecations

## Performance Considerations

- Avoid unnecessary re-renders
- Cache expensive computations
- Use pagination for large datasets
- Monitor memory usage
- Profile before optimizing

## Security

- Never commit secrets or API keys
- Use environment variables
- Validate user input
- Sanitize data before storage
- Use HTTPS for external APIs
- Keep dependencies updated

## Reporting Issues

### Bug Report

```markdown
## Description
Clear description of the bug

## Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: Windows/Mac/Linux
- Node version: 20.x
- npm version: 10.x

## Logs
```
Paste relevant logs here
```
```

### Feature Request

```markdown
## Description
Clear description of the feature

## Use Case
Why is this feature needed?

## Proposed Solution
How should it work?

## Alternatives
Other possible approaches

## Additional Context
Any other relevant information
```

## Workspace Commands

```bash
# Build all workspaces
npm run build

# Build specific workspace
npm run build -w @prabu/meteora

# Run dev for specific workspace
npm run dev -w @prabu/prabu-siliwangi

# Type check all workspaces
npm run typecheck

# Run tests for all workspaces
npm run test
```

## Adding New Features

### 1. Create Feature Branch

```bash
git checkout -b feature/my-feature
```

### 2. Create Package (if reusable)

```bash
mkdir packages/my-feature
cd packages/my-feature
npm init -y
```

Update `package.json`:
```json
{
  "name": "@prabu/my-feature",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts"
}
```

### 3. Add to Workspaces

Update root `package.json`:
```json
{
  "workspaces": [
    "apps/*",
    "packages/*"
  ]
}
```

### 4. Implement Feature

- Write TypeScript code
- Add tests
- Add documentation
- Export public API

### 5. Integrate into Main App

Import and use in `apps/prabu-siliwangi/src/`

### 6. Submit PR

Follow PR process above

## Debugging

### Enable Debug Logging

```env
LOG_LEVEL=debug
```

### Use VS Code Debugger

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Program",
      "program": "${workspaceFolder}/apps/prabu-siliwangi/src/index.ts",
      "preLaunchTask": "npm: build",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

### Common Issues

**Module not found**
```bash
npm install
npm run build
```

**Type errors**
```bash
npm run typecheck
```

**Build fails**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag v1.0.0`
4. Push to GitHub: `git push origin main --tags`
5. Create GitHub release with changelog

## Getting Help

- Check existing issues and PRs
- Read documentation in README.md and SETUP.md
- Ask in GitHub discussions
- Review similar code in the project

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- GitHub contributors page
- Release notes

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (Private - All rights reserved).

---

Thank you for contributing to Prabu-Siliwangi! 🚀