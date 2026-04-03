import { RpsMatch } from '../components/features/RpsMatch';

export const Home = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[color:var(--bg-canvas)] text-[color:var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(36,80,216,0.12),transparent_45%),radial-gradient(circle_at_88%_18%,rgba(223,47,91,0.1),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.46),rgba(255,255,255,0.02))]"
      />

      <div className="relative">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <RpsMatch />
        </main>
      </div>
    </div>
  );
};
