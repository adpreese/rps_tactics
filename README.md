# React + Vite + TypeScript Starter

A modern, production-ready React application built with Vite, TypeScript, Tailwind CSS, and best practices for 2025.

## Features

- ⚡️ **Vite 7** - Lightning fast build tool and dev server
- ⚛️ **React 19** - Latest React with modern hooks and features
- 🔷 **TypeScript** - Full type safety with strict mode
- 🎨 **Tailwind CSS v4** - Utility-first CSS framework with Vite plugin
- 🧪 **Vitest** - Fast unit testing with React Testing Library
- 🔧 **Biome** - Fast, modern linting and formatting
- 📁 **Type-based architecture** - Organized folder structure separating logic from display
- 🚀 **GitHub Pages ready** - Automatic deployment via GitHub Actions
- ✅ **Test coverage** - Comprehensive tests with examples

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 | UI library |
| TypeScript 5.9 | Type safety |
| Vite 7 | Build tool and dev server |
| Tailwind CSS v4 | Styling |
| Vitest | Testing framework |
| React Testing Library | Component testing |
| Biome | Linting and formatting |

## Getting Started

### Prerequisites

- **Node.js** >= 20
- **npm** (or your preferred package manager)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd base_repo

# Install dependencies
npm install
```

### Development

```bash
# Start development server (http://localhost:5173)
npm run dev
```

The dev server features:
- Hot Module Replacement (HMR)
- Fast refresh for React components
- Instant TypeScript type checking

### Building

```bash
# Create production build
npm run build

# Preview production build locally
npm run preview
```

Build output will be in the `dist/` directory.

## Testing

```bash
# Run tests in watch mode
npm run test

# Run tests once
npm run test -- --run

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Format code
npm run format

# Check formatting without changes
npm run format:check

# Run all Biome checks
npm run biome:check

# Fix all Biome issues
npm run biome:fix
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable presentational components
│   │   └── Button/      # Example: Button component with tests
│   ├── layout/          # Layout wrapper components
│   │   └── Header/      # Example: Header component
│   └── features/        # Feature-specific components with business logic
├── hooks/               # Custom React hooks (reusable)
│   └── useLocalStorage.ts
├── pages/               # Page/route components
│   └── Home.tsx
├── services/            # API clients and external services
│   └── apiClient.ts
├── types/               # TypeScript type definitions
│   └── common.ts
├── utils/               # Pure utility functions
│   └── formatters.ts
├── App.tsx              # Root component
├── App.test.tsx         # App component tests
├── main.tsx             # Application entry point
└── index.css            # Global styles (Tailwind imports)
```

### Folder Organization Philosophy

- **`components/ui/`** - Pure presentational components with no business logic
- **`components/layout/`** - Layout wrappers (Header, Footer, Sidebar, etc.)
- **`components/features/`** - Components with business logic, API calls, state management
- **`hooks/`** - Custom hooks used by multiple components
- **`pages/`** - Top-level page components that compose features
- **`services/`** - API integrations and external service clients
- **`types/`** - Shared TypeScript definitions
- **`utils/`** - Pure helper functions with no React dependencies

## Deployment

This project is configured for automatic deployment to GitHub Pages.

### Initial Setup

1. Go to your repository **Settings > Pages**
2. Under **Build and deployment**, set source to **GitHub Actions**
3. The workflow will automatically deploy on push to `main`

### Configuration

Update the `base` path in `vite.config.ts`:

```typescript
// For project pages (username.github.io/repo-name)
base: '/repo-name/'

// For user/organization pages (username.github.io)
base: '/'
```

### Manual Deployment

```bash
# Build the project
npm run build

# The dist/ folder can be deployed to any static hosting service
```

## Environment Variables

Create `.env.development` and `.env.production` files for environment-specific configuration:

```bash
# .env.development
VITE_API_URL=http://localhost:3000

# .env.production
VITE_API_URL=https://api.example.com
```

Access in code:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Run tests: `npm run test`
4. Run linting: `npm run biome:fix`
5. Commit your changes: `git commit -m "Add my feature"`
6. Push to the branch: `git push origin feature/my-feature`
7. Submit a pull request

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run test` | Run tests in watch mode |
| `npm run test:ui` | Run tests with UI |
| `npm run test:coverage` | Generate coverage report |
| `npm run lint` | Lint code |
| `npm run lint:fix` | Fix linting issues |
| `npm run format` | Format code |
| `npm run format:check` | Check formatting |
| `npm run biome:check` | Run all Biome checks |
| `npm run biome:fix` | Fix all Biome issues |

## Best Practices

- ✅ Use TypeScript strict mode for type safety
- ✅ Write tests for all components and utilities
- ✅ Keep components small and focused (single responsibility)
- ✅ Separate logic (hooks, services) from presentation (UI components)
- ✅ Use Tailwind utilities instead of custom CSS
- ✅ Follow accessibility best practices (semantic HTML, ARIA labels)
- ✅ Run linter and formatter before committing
- ✅ Maintain 80%+ test coverage

## License

MIT

## Support

For questions or issues, please open an issue on GitHub.
