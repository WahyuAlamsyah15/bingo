import { Link } from 'react-router-dom';

export default function Layout({ children, compact = false }) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top_left,#38bdf8,transparent_35%),radial-gradient(circle_at_top_right,#facc15,transparent_30%)] opacity-40" />
      <div className={`relative mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 ${compact ? '' : 'sm:py-8'}`}>
        <header className="mb-5 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-black tracking-wide text-slate-900">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-950 text-sm text-white shadow-glow">
              B
            </span>
            Bingo Online
          </Link>
        </header>
        {children}
      </div>
    </main>
  );
}
