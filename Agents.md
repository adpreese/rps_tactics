# Agents.md - Guide for AI Coding Agents

This file provides detailed guidance for AI coding agents (Claude, GitHub Copilot, etc.) working on this codebase.

## Quick Reference

### Project Setup
```bash
npm install          # Install dependencies
npm run dev         # Start development server
npm run test        # Run tests
npm run biome:fix   # Fix code quality issues
```

### Project Goals
- ✅ Maintainable, type-safe React application
- ✅ High test coverage (80%+)
- ✅ Consistent code quality with Biome
- ✅ Automatic deployment to GitHub Pages

## Folder Structure Deep Dive

```
src/
├── components/
│   ├── ui/          → Presentational components only (Button, Card, Input, etc.)
│   ├── layout/      → Layout wrappers (Header, Footer, Sidebar, PageLayout)
│   └── features/    → Business logic + UI (LoginForm, ProductCard, etc.)
├── hooks/           → Custom React hooks (only if used by 2+ components)
├── pages/           → Top-level page/route components
├── services/        → API clients, external service integrations
├── types/           → TypeScript type definitions (organized by domain)
└── utils/           → Pure utility functions (no React dependencies)
```

### When to Put Code Where

| Code Type | Location | Example |
|-----------|----------|---------|
| Reusable button/input | `components/ui/` | Button, Input, Card, Modal |
| Page wrapper | `components/layout/` | Header, Footer, Sidebar |
| Feature with logic | `components/features/` | LoginForm, UserProfile |
| Reusable state logic | `hooks/` | useLocalStorage, useFetch |
| Route component | `pages/` | Home, Dashboard, About |
| API call | `services/` | userService, authService |
| Type definition | `types/` | User, ApiResponse |
| Helper function | `utils/` | formatDate, validateEmail |

## Component Guidelines

### UI Components (`components/ui/`)

**Rules:**
- NO hooks except useState for internal UI state
- NO API calls or side effects
- ALL styling via Tailwind classes
- MUST accept props for customization
- MUST extend appropriate HTML element props

**Template:**
```typescript
// src/components/ui/MyButton/MyButton.tsx
import { ButtonHTMLAttributes } from 'react';

export interface MyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export const MyButton = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: MyButtonProps) => {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
  };

  const sizes = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${variants[variant]} ${sizes[size]} ${className} rounded transition-colors`}
      {...props}
    >
      {children}
    </button>
  );
};
```

### Feature Components (`components/features/`)

**Rules:**
- CAN use hooks and side effects
- CAN connect to services/APIs
- CAN manage complex state
- SHOULD be organized by feature domain

**Template:**
```typescript
// src/components/features/UserProfile/UserProfile.tsx
import { useState, useEffect } from 'react';
import { Button } from '../../ui/Button';
import { userService } from '../../../services/userService';
import type { User } from '../../../types';

export interface UserProfileProps {
  userId: string;
}

export const UserProfile = ({ userId }: UserProfileProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    userService
      .getUser(userId)
      .then(setUser)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">{user.name}</h2>
      <p>{user.email}</p>
      <Button onClick={() => console.log('Edit')}>Edit Profile</Button>
    </div>
  );
};
```

## Testing Requirements

### MANDATORY: Every Component Needs Tests

**For UI Components:**
```typescript
// src/components/ui/Button/Button.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });

  it('applies variant styles', () => {
    render(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-blue-600');
  });

  it('handles click events', async () => {
    const user = userEvent.setup();
    let clicked = false;
    render(<Button onClick={() => (clicked = true)}>Click</Button>);

    await user.click(screen.getByRole('button'));
    expect(clicked).toBe(true);
  });

  it('can be disabled', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

**For Feature Components:**
```typescript
// src/components/features/UserProfile/UserProfile.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { UserProfile } from './UserProfile';
import * as userService from '../../../services/userService';

vi.mock('../../../services/userService');

describe('UserProfile', () => {
  it('displays loading state initially', () => {
    vi.spyOn(userService, 'getUser').mockReturnValue(new Promise(() => {}));
    render(<UserProfile userId="123" />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays user data after loading', async () => {
    const mockUser = { id: '123', name: 'John Doe', email: 'john@example.com' };
    vi.spyOn(userService, 'getUser').mockResolvedValue(mockUser);

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('handles errors gracefully', async () => {
    vi.spyOn(userService, 'getUser').mockRejectedValue(new Error('Network error'));

    render(<UserProfile userId="123" />);

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

### Testing Best Practices

1. **Query Priority:**
   - `getByRole` (BEST - semantic, accessible)
   - `getByLabelText` (GOOD - for form inputs)
   - `getByPlaceholderText` (OK)
   - `getByText` (OK)
   - `getByTestId` (LAST RESORT)

2. **Async Testing:**
   - Use `findBy*` for elements that appear after async operations
   - Use `waitFor` for complex assertions
   - Always `await` user interactions

3. **User Events:**
   - ALWAYS use `userEvent` instead of `fireEvent`
   - Setup user: `const user = userEvent.setup()`
   - Await all interactions: `await user.click(...)`

4. **Mocking:**
   - Mock services and external dependencies
   - Use `vi.mock()` for module mocks
   - Use `vi.spyOn()` for spying on specific functions

## Type Definitions

### Creating Types

```typescript
// src/types/user.ts
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: Date;
}

export interface UserCredentials {
  email: string;
  password: string;
}

export type UserUpdate = Partial<Omit<User, 'id' | 'createdAt'>>;
```

```typescript
// src/types/index.ts
export type { User, UserCredentials, UserUpdate } from './user';
export type { ApiResponse, ApiError, LoadingState } from './common';
```

### Type Rules

- Use `interface` for object shapes
- Use `type` for unions, intersections, primitives
- Export all public types
- Organize by domain (user.ts, product.ts, etc.)
- NO `any` types (use `unknown` if necessary)

## Services and API Integration

### Creating a Service

```typescript
// src/services/userService.ts
import { apiClient } from './apiClient';
import type { User, UserUpdate } from '../types';

export const userService = {
  getUser: async (id: string): Promise<User> => {
    return apiClient.get<User>(`/users/${id}`);
  },

  updateUser: async (id: string, data: UserUpdate): Promise<User> => {
    return apiClient.post<User>(`/users/${id}`, data);
  },

  deleteUser: async (id: string): Promise<void> => {
    return apiClient.delete(`/users/${id}`);
  },
};
```

```typescript
// src/services/index.ts
export { apiClient } from './apiClient';
export { userService } from './userService';
```

## Hooks

### When to Create a Hook

- Logic is used by 2+ components
- Encapsulates complex stateful logic
- Manages subscriptions or side effects

### Hook Template

```typescript
// src/hooks/useFetch.ts
import { useState, useEffect } from 'react';

export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setData(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}
```

## Utilities

### Creating Utility Functions

```typescript
// src/utils/validators.ts
export const validateEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
};
```

### Utility Rules

- MUST be pure functions (no side effects)
- MUST NOT depend on React
- SHOULD have unit tests
- SHOULD be well-documented

## Code Quality Standards

### Before Every Commit

```bash
# 1. Run tests
npm run test -- --run

# 2. Fix code quality issues
npm run biome:fix

# 3. Verify build succeeds
npm run build
```

### TypeScript Rules

- ✅ NO `any` without `@ts-expect-error` comment
- ✅ Explicit return types for public functions
- ✅ All function parameters must have types
- ✅ Use `unknown` instead of `any` when type is truly unknown
- ✅ Prefer `interface` for object shapes
- ✅ Use strict mode (already enabled)

### Biome Rules

- Single quotes for TS/JS, double quotes for JSX
- 2-space indentation
- 100-character line width
- Semicolons required
- Trailing commas in multiline (ES5 style)

## Common Tasks

### Task: Add a New UI Component

1. Create folder: `src/components/ui/ComponentName/`
2. Create files:
   - `ComponentName.tsx` - Component implementation
   - `ComponentName.test.tsx` - Tests
   - `index.ts` - Exports
3. Write component with proper TypeScript props
4. Write tests covering main functionality
5. Export from `index.ts`

### Task: Add a New Page

1. Create: `src/pages/PageName.tsx`
2. Import layout components from `components/layout/`
3. Compose from feature components
4. Export from `src/pages/index.ts`
5. Add route (when router is configured)

### Task: Add a New Hook

1. Create: `src/hooks/useHookName.ts`
2. Ensure it's used by 2+ components
3. Write tests in same folder
4. Export from `src/hooks/index.ts`

### Task: Add API Integration

1. Define types in `src/types/`
2. Create service in `src/services/`
3. Use service in feature components
4. Mock service in tests

## File Naming Conventions

| File Type | Naming Convention | Example |
|-----------|------------------|---------|
| Component | PascalCase.tsx | `Button.tsx` |
| Test | PascalCase.test.tsx | `Button.test.tsx` |
| Hook | camelCase.ts (with `use` prefix) | `useLocalStorage.ts` |
| Utility | camelCase.ts | `formatDate.ts` |
| Type | camelCase.ts or domain.ts | `user.ts`, `common.ts` |
| Service | camelCase.ts | `userService.ts` |
| Config | camelCase.config.ts | `vite.config.ts` |

## Build and Deployment

### Building Locally

```bash
npm run build        # Creates dist/ folder
npm run preview      # Preview build at localhost:4173
```

### Deployment to GitHub Pages

1. Update `base` in `vite.config.ts`:
   - Project pages: `base: '/repo-name/'`
   - User pages: `base: '/'`

2. Push to `main` branch

3. GitHub Actions automatically:
   - Installs dependencies
   - Runs linter
   - Runs tests
   - Builds project
   - Deploys to GitHub Pages

4. Configure in repo Settings > Pages > Source: GitHub Actions

## Debugging Tips

- **Type errors**: Run `tsc --noEmit`
- **Test failures**: Use `npm run test:ui`
- **Build issues**: Check `npm run build` output
- **Runtime errors**: Use browser DevTools
- **Component issues**: Use React DevTools extension

## Important Rules (DO NOT VIOLATE)

1. ❌ NEVER commit without running tests
2. ❌ NEVER commit without running `npm run biome:fix`
3. ❌ NEVER use `any` without explicit reason
4. ❌ NEVER put business logic in UI components
5. ❌ NEVER create CSS files (use Tailwind)
6. ❌ NEVER skip writing tests for new components
7. ❌ NEVER hardcode API URLs (use env variables)
8. ❌ NEVER commit sensitive data (API keys, tokens)

## When in Doubt

1. Check existing similar files for patterns
2. Refer to Claude.md for architecture decisions
3. Look at recent commits for examples
4. Run `npm run test` to verify changes
5. Default to strict TypeScript and test-driven development

## Summary Checklist

Before marking a task complete:

- [ ] TypeScript types are defined and exported
- [ ] Component/function is implemented
- [ ] Tests are written and passing
- [ ] Biome linting passes
- [ ] Build succeeds
- [ ] No console errors in dev mode
- [ ] Exports are added to index files
- [ ] Documentation updated (if needed)
