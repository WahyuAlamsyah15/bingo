import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Loader2 } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { getPlayerId } from '../utils/playerId.js';
import { createUniqueRoom } from '../utils/room.js';

export default function CreateRoom() {
  const navigate = useNavigate();
  const playerId = useMemo(() => getPlayerId(), []);
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function createRoom() {
      try {
        const code = await createUniqueRoom(playerId);
        if (active) setRoomCode(code);
      } catch (err) {
        if (active) setError(err.message || 'Gagal membuat room.');
      }
    }

    createRoom();
    return () => {
      active = false;
    };
  }, [playerId]);

  async function copyRoomCode() {
    await navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Layout>
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl sm:p-8">
        {!roomCode && !error && (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="animate-spin text-sky-600" size={36} />
            <p className="font-bold text-slate-700">Membuat room...</p>
          </div>
        )}

        {error && (
          <div className="py-8">
            <p className="font-bold text-rose-700">{error}</p>
            <button onClick={() => navigate('/')} className="mt-5 rounded-xl bg-slate-950 px-5 py-3 font-black text-white">
              Kembali
            </button>
          </div>
        )}

        {roomCode && (
          <>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-sky-700">Kode Room</p>
            <div className="mt-4 rounded-2xl bg-slate-950 px-5 py-6 text-6xl font-black tracking-[0.18em] text-white sm:text-7xl">
              {roomCode}
            </div>
            <button
              onClick={copyRoomCode}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-black text-slate-900 shadow-sm hover:bg-slate-50"
            >
              <Copy size={18} />
              {copied ? 'Tersalin' : 'Copy'}
            </button>
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
              Menunggu pemain lain bergabung...
            </p>
            <button
              onClick={() => navigate(`/room/${roomCode}`)}
              className="mt-4 w-full rounded-xl bg-sky-500 px-5 py-3 font-black text-white hover:bg-sky-600"
            >
              Masuk ke Room
            </button>
          </>
        )}
      </section>
    </Layout>
  );
}
