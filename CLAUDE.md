# Claude.md - AI Context Guide

This file provides context for AI assistants (like Claude) working on this codebase.

## Project Overview

A production-ready React + TypeScript application built with modern tooling and best practices. The project emphasizes:
- **Type safety** - TypeScript with strict mode enabled
- **Test coverage** - Vitest + React Testing Library
- **Code quality** - Biome for linting and formatting
- **Performance** - Optimized builds with code splitting
- **Developer experience** - Fast HMR, instant type checking

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | >= 20 | Runtime environment |
| React | ^19.2 | UI library |
| TypeScript | ~5.9 | Type safety |
| Vite | ^7.2 | Build tool and dev server |
| Tailwind CSS | v4 | Utility-first styling |
| Vitest | ^4.0 | Testing framework |
| React Testing Library | ^16.3 | Component testing |
| Biome | 2.3 | Linting and formatting |

## Architecture Philosophy

### Type-Based Folder Structure

The project uses a type-based architecture that separates concerns by **type of code** rather than feature:

```
src/
├── components/
│   ├── ui/          # Pure presentational components
│   ├── layout/      # Layout wrappers (Header, Footer, etc.)
│   └── features/    # Business logic components
├── hooks/           # Reusable custom hooks
├── pages/           # Top-level page components
├── services/        # API clients and integrations
├── types/           # TypeScript definitions
└── utils/           # Pure utility functions
```

### Component Classification

**UI Components** (`components/ui/`)
- Presentational only, no business logic
- Accept all configuration via props
- Reusable across features
- Example: Button, Card, Modal, Input

**Layout Components** (`components/layout/`)
- Structure and positioning
- Wrapper components
- Example: Header, Footer, Sidebar, PageLayout

**Feature Components** (`components/features/`)
- Contain business logic
- May use hooks and state management
- Connect to services/APIs
- Feature-specific, less reusable

## Common Commands

```bash
# Development
npm run dev              # Start dev server at localhost:5173
npm run build            # Production build
npm run preview          # Preview production build

# Testing
npm run test            # Run tests in watch mode
npm run test:ui         # Visual test runner
npm run test:coverage   # Generate coverage report

# Code Quality
npm run lint            # Check for linting issues
npm run lint:fix        # Auto-fix linting issues
npm run format          # Format code
npm run biome:fix       # Run all Biome checks and fixes
```

## Key Configuration Files

### `vite.config.ts`
- Build configuration and plugins
- **Base path** for GitHub Pages deployment
- Chunk optimization settings
- Change `base: '/'` to `base: '/repo-name/'` for project pages

### `tsconfig.json`
- TypeScript compiler options
- **Strict mode enabled** for maximum type safety
- Path aliases (if configured)

### `biome.json`
- Linting and formatting rules
- Configured for React + TypeScript
- Single quotes for JS/TS, double quotes for JSX

### `vitest.config.ts`
- Test environment: jsdom
- Global test utilities enabled
- Setup file: `src/setupTests.ts`
- Coverage configuration

## Development Patterns

### Creating a New Component

```typescript
// src/components/ui/MyComponent/MyComponent.tsx
import { HTMLAttributes } from 'react';

export interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'special';
}

export const MyComponent = ({
  variant = 'default',
  className = '',
  ...props
}: MyComponentProps) => {
  return (
    <div className={`base-classes ${className}`} {...props}>
      Content
    </div>
  );
};
```

```typescript
// src/components/ui/MyComponent/MyComponent.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders successfully', () => {
    render(<MyComponent>Test</MyComponent>);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

```typescript
// src/components/ui/MyComponent/index.ts
export { MyComponent } from './MyComponent';
export type { MyComponentProps } from './MyComponent';
```

### Using Custom Hooks

```typescript
// src/hooks/useMyHook.ts
import { useState, useEffect } from 'react';

export function useMyHook(param: string) {
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Logic here
    setLoading(false);
  }, [param]);

  return { data, loading };
}
```

### Creating a Service

```typescript
// src/services/myService.ts
import { apiClient } from './apiClient';
import type { MyData } from '../types';

export const myService = {
  getData: async (id: string): Promise<MyData> => {
    return apiClient.get<MyData>(`/endpoint/${id}`);
  },

  updateData: async (id: string, data: Partial<MyData>): Promise<MyData> => {
    return apiClient.post<MyData>(`/endpoint/${id}`, data);
  },
};
```

### Defining Types

```typescript
// src/types/myDomain.ts
export interface MyData {
  id: string;
  name: string;
  status: 'active' | 'inactive';
  metadata?: Record<string, unknown>;
}

export type MyDataUpdate = Partial<Omit<MyData, 'id'>>;
```

## Testing Strategy

### Component Tests
- Test user behavior, not implementation
- Use semantic queries: `getByRole`, `getByLabelText`, `getByText`
- Prefer `userEvent` over `fireEvent` for interactions
- Mock external dependencies

### Test Structure
```typescript
describe('ComponentName', () => {
  it('renders correctly', () => {
    // Arrange & Act
    render(<Component />);

    // Assert
    expect(screen.getByRole('...')).toBeInTheDocument();
  });

  it('handles user interaction', async () => {
    const user = userEvent.setup();
    render(<Component />);

    await user.click(screen.getByRole('button'));

    expect(/* result */).toBe(/* expected */);
  });
});
```

## Styling with Tailwind

- Use Tailwind utility classes directly in components
- No separate CSS files for components
- Use `className` prop for customization
- Combine base styles with prop-based variants

```typescript
const variants = {
  primary: 'bg-blue-600 text-white',
  secondary: 'bg-gray-200 text-gray-800',
};

<button className={`${variants[variant]} px-4 py-2 rounded`}>
  {children}
</button>
```

## Environment Variables

- Prefix with `VITE_` to expose to client
- Define in `.env.development` and `.env.production`
- Access via `import.meta.env.VITE_*`
- Type in `vite-env.d.ts`

```typescript
// vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}
```

## Deployment

- Automatic deployment to GitHub Pages on push to `main`
- Workflow: `.github/workflows/deploy.yml`
- Update `base` in `vite.config.ts` for your repo name
- Go to Settings > Pages > Set source to "GitHub Actions"

## Important Conventions

1. **Naming**
   - Components: PascalCase (`MyComponent.tsx`)
   - Hooks: camelCase with `use` prefix (`useMyHook.ts`)
   - Utils: camelCase (`formatDate.ts`)
   - Types: PascalCase for interfaces/types

2. **File Organization**
   - One component per file
   - Group related files in folders
   - Export from `index.ts` in component folders

3. **Exports**
   - Named exports for components and utilities
   - Export types alongside components

4. **TypeScript**
   - No implicit `any`
   - Explicit return types for public functions
   - Interface for objects, type for unions/primitives

5. **Testing**
   - Every component must have a `.test.tsx` file
   - Aim for 80%+ coverage
   - Test user behavior, not implementation details

## Performance Considerations

- Vite automatically code-splits the vendor bundle
- Lazy load heavy components: `const Heavy = React.lazy(() => import('./Heavy'))`
- Tailwind purges unused CSS automatically in production
- Use `React.memo()` for expensive components when needed
- Monitor bundle size with `npm run build`

## Common Pitfalls

❌ **Don't** use `any` type without good reason
✅ **Do** use specific types or `unknown`

❌ **Don't** put business logic in UI components
✅ **Do** extract logic to hooks or services

❌ **Don't** create custom CSS files
✅ **Do** use Tailwind utilities

❌ **Don't** test implementation details
✅ **Do** test user-visible behavior

❌ **Don't** commit without running tests and linter
✅ **Do** run `npm run test` and `npm run biome:fix`

## Debugging

- **Dev Server Issues**: Check Vite console for errors
- **Type Errors**: Run `tsc --noEmit` for full type check
- **Test Failures**: Use `npm run test:ui` for interactive debugging
- **Build Issues**: Check `npm run build` output
- **React Issues**: Use React DevTools extension

## Git Workflow

1. Create feature branch: `git checkout -b feature/name`
2. Make changes and write tests
3. Run quality checks: `npm run biome:fix && npm run test -- --run`
4. Commit with descriptive message
5. Push and create pull request
6. CI runs tests and linter
7. Deploy happens automatically on merge to `main`

## Contact

For questions about architecture or patterns, refer to this document. For specific implementation questions, check existing similar components in the codebase for reference.
