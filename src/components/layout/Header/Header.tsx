export interface HeaderProps {
  title?: string;
}

export const Header = ({ title = 'My React App' }: HeaderProps) => {
  return (
    <header className="border-b border-[color:var(--border-subtle)] bg-[linear-gradient(115deg,rgba(255,255,255,0.96),rgba(236,243,255,0.9))] shadow-[0_8px_30px_-22px_rgba(15,23,42,0.55)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-muted)]">
            Tactical Simulation
          </p>
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[color:var(--text-primary)] sm:text-3xl">
            {title}
          </h1>
        </div>
      </div>
    </header>
  );
};
