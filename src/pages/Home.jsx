import { Link } from 'react-router-dom';
import { Plus, LogIn } from 'lucide-react';
import Layout from '../components/Layout.jsx';

export default function Home() {
  return (
    <Layout>
      <section className="grid min-h-[70vh] items-center gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="mb-3 text-sm font-black uppercase tracking-[0.22em] text-sky-700">
            Realtime 2 pemain
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.02] text-slate-950 sm:text-7xl">
            Bingo Online
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
            Buat room, bagikan kode, lalu pilih angka bergiliran. Angka yang sama otomatis tersilang di kartu kedua pemain.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/create"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-4 font-black text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              <Plus size={20} />
              Buat Room
            </Link>
            <Link
              to="/join"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-4 font-black text-slate-950 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50"
            >
              <LogIn size={20} />
              Join Room
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 25 }, (_, index) => (
              <div
                key={index}
                className={`grid aspect-square place-items-center rounded-lg text-lg font-black ${
                  [0, 6, 12, 18, 24].includes(index)
                    ? 'bg-emerald-100 text-emerald-900 ring-2 ring-emerald-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {[19, 7, 3, 14, 25, 5, 1, 11, 22, 8, 17, 10, 2, 24, 6, 12, 21, 4, 9, 16, 23, 15, 20, 13, 18][index]}
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
