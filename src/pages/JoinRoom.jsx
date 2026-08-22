import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, runTransaction } from 'firebase/firestore';
import { LogIn } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { db } from '../firebase.js';
import { createInitialMarks, generateCard } from '../utils/generateCard.js';
import { getPlayerId } from '../utils/playerId.js';

export default function JoinRoom() {
  const navigate = useNavigate();
  const playerId = useMemo(() => getPlayerId(), []);
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function joinRoom(event) {
    event.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!code) return;

    setLoading(true);
    setError('');

    try {
      await runTransaction(db, async (transaction) => {
        const roomRef = doc(db, 'rooms', code);
        const snapshot = await transaction.get(roomRef);

        if (!snapshot.exists()) {
          throw new Error('Room tidak ditemukan');
        }

        const room = snapshot.data();
        const existingPlayer = room.players.find((player) => player.id === playerId);

        if (existingPlayer) return;
        if (room.players.length >= 2) {
          throw new Error('Room sudah penuh');
        }

        transaction.update(roomRef, {
          players: [...room.players, { id: playerId, ready: true }],
          [`cards.${playerId}`]: generateCard(),
          [`marks.${playerId}`]: createInitialMarks(),
          [`scores.${playerId}`]: 0,
          status: 'playing',
          currentTurn: room.currentTurn || room.players[0].id,
        });
      });

      navigate(`/room/${code}`);
    } catch (err) {
      setError(err.message || 'Gagal masuk room.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-3xl font-black text-slate-950">Join Room</h1>
        <form onSubmit={joinRoom} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">Kode room</span>
            <input
              value={roomCode}
              onChange={(event) => setRoomCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-4 text-center text-3xl font-black tracking-[0.18em] outline-none ring-sky-300 focus:ring-4"
              placeholder="ABC123"
              autoFocus
            />
          </label>

          {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading || roomCode.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-4 font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn size={20} />
            {loading ? 'Masuk...' : 'Join Room'}
          </button>
        </form>
      </section>
    </Layout>
  );
}
