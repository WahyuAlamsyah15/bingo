import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { Copy, Home, RotateCcw, Trophy } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import BingoCard from '../components/BingoCard.jsx';
import CalledHistory from '../components/CalledHistory.jsx';
import TurnIndicator from '../components/TurnIndicator.jsx';
import { db } from '../firebase.js';
import { createInitialMarks, createNumberPool, generateCard } from '../utils/generateCard.js';
import { getPlayerId } from '../utils/playerId.js';
import { getBingoProgress, getCompletedLineDetails } from '../utils/checkBingo.js';

export default function Game() {
  const { roomCode = '' } = useParams();
  const navigate = useNavigate();
  const playerId = useMemo(() => getPlayerId(), []);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const roomRef = doc(db, 'rooms', roomCode.toUpperCase());
    const unsubscribe = onSnapshot(
      roomRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setError('Room tidak ditemukan');
          setRoom(null);
        } else {
          setError('');
          setRoom(snapshot.data());
        }
        setLoading(false);
      },
      () => {
        setError('Koneksi realtime terputus. Coba refresh halaman.');
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [roomCode]);

  const myCard = room?.cards?.[playerId];
  const myMarks = room?.marks?.[playerId];
  const isPlayer = Boolean(room?.players?.some((player) => player.id === playerId));
  const isMyTurn = room?.currentTurn === playerId;
  const opponentReady = (room?.players?.length || 0) === 2;
  const myProgress = myMarks ? getBingoProgress(myMarks) : 0;
  const myCompletedLines = myMarks ? getCompletedLineDetails(myMarks) : [];
  const opponentId = room?.players?.find((player) => player.id !== playerId)?.id;
  const myScore = room?.scores?.[playerId] || 0;
  const opponentScore = opponentId ? room?.scores?.[opponentId] || 0 : 0;

  async function copyRoomCode() {
    await navigator.clipboard.writeText(roomCode.toUpperCase());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function selectNumber(number) {
    if (!room || !isMyTurn || room.status !== 'playing') return;
    if (room.calledHistory?.includes(number)) return;

    setBusy(true);
    setError('');

    try {
      await runTransaction(db, async (transaction) => {
        const roomRef = doc(db, 'rooms', roomCode.toUpperCase());
        const snapshot = await transaction.get(roomRef);
        if (!snapshot.exists()) throw new Error('Room tidak ditemukan');

        const freshRoom = snapshot.data();
        if (freshRoom.status !== 'playing') throw new Error('Game belum aktif.');
        if (freshRoom.currentTurn !== playerId) throw new Error('Belum giliranmu.');
        if (freshRoom.calledHistory?.includes(number)) throw new Error('Angka itu sudah dipilih.');

        const playerCard = freshRoom.cards?.[playerId] || [];
        if (!playerCard.includes(number)) throw new Error('Angka itu tidak ada di kartumu.');

        const pool = (freshRoom.remainingNumbers || []).filter((value) => value !== number);
        const nextPlayer = freshRoom.players.find((player) => player.id !== playerId)?.id || playerId;
        const nextMarks = { ...(freshRoom.marks || {}) };

        freshRoom.players.forEach((player) => {
          const card = freshRoom.cards?.[player.id] || [];
          const marks = [...(freshRoom.marks?.[player.id] || createInitialMarks())];
          const markIndex = card.findIndex((value) => value === number);
          if (markIndex >= 0) marks[markIndex] = true;
          nextMarks[player.id] = marks;
        });

        const currentPlayerLines = getBingoProgress(nextMarks[playerId]);
        const opponent = freshRoom.players.find((player) => player.id !== playerId);
        const opponentLines = opponent ? getBingoProgress(nextMarks[opponent.id]) : 0;
        const winner = currentPlayerLines >= 5 ? playerId : opponentLines >= 5 ? opponent.id : null;

        const nextScores = { ...(freshRoom.scores || {}) };
        if (winner) {
          nextScores[winner] = (nextScores[winner] || 0) + 1;
        }

        transaction.update(roomRef, {
          marks: nextMarks,
          remainingNumbers: pool,
          calledHistory: [...(freshRoom.calledHistory || []), number],
          lastCalledNumber: number,
          currentTurn: winner ? playerId : nextPlayer,
          status: winner ? 'finished' : 'playing',
          winner,
          scores: nextScores,
        });
      });
    } catch (err) {
      setError(err.message || 'Gagal memilih angka.');
    } finally {
      setBusy(false);
    }
  }

  async function resetRoom() {
    if (!room || room.status !== 'finished') return;
    setBusy(true);
    setError('');

    try {
      await runTransaction(db, async (transaction) => {
        const roomRef = doc(db, 'rooms', roomCode.toUpperCase());
        const snapshot = await transaction.get(roomRef);
        if (!snapshot.exists()) throw new Error('Room tidak ditemukan');

        const freshRoom = snapshot.data();
        const players = freshRoom.players || [];
        if (players.length < 2) throw new Error('Butuh dua pemain untuk main lagi.');

        const cards = {};
        const marks = {};
        players.forEach((player) => {
          cards[player.id] = generateCard();
          marks[player.id] = createInitialMarks();
        });

        transaction.update(roomRef, {
          letters: ['B', 'I', 'N', 'G', 'O'],
          cards,
          marks,
          remainingNumbers: createNumberPool(),
          calledHistory: [],
          lastCalledNumber: null,
          currentTurn: players[0].id,
          status: 'playing',
          winner: null,
        });
      });
    } catch (err) {
      setError(err.message || 'Gagal reset room.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <Layout compact>
        <div className="rounded-xl border border-slate-200 bg-white p-6 font-bold text-slate-700 shadow-sm">
          Memuat room...
        </div>
      </Layout>
    );
  }

  if (error && !room) {
    return (
      <Layout compact>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 font-bold text-rose-700">
          {error}
        </div>
      </Layout>
    );
  }

  if (!isPlayer || !myCard || !myMarks) {
    return (
      <Layout compact>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <p className="font-bold text-amber-900">Kamu belum terdaftar di room ini.</p>
          <button
            onClick={() => navigate('/join')}
            className="mt-4 rounded-xl bg-slate-950 px-5 py-3 font-black text-white"
          >
            Join Room
          </button>
        </div>
      </Layout>
    );
  }

  const finished = room.status === 'finished';
  const won = room.winner === playerId;

  return (
    <Layout compact>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Room</p>
                <div className="mt-1 flex items-center gap-2">
                  <h1 className="text-3xl font-black tracking-[0.12em] text-slate-950">{roomCode.toUpperCase()}</h1>
                  <button onClick={copyRoomCode} className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50" aria-label="Copy room code">
                    <Copy size={18} />
                  </button>
                  {copied && <span className="text-xs font-bold text-emerald-700">Tersalin</span>}
                </div>
              </div>
              <Link to="/" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-black text-slate-800 hover:bg-slate-50">
                <Home size={18} />
                Home
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Skormu</p>
              <p className="mt-1 text-4xl font-black text-emerald-600">{myScore}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Skor Lawan</p>
              <p className="mt-1 text-4xl font-black text-slate-700">{opponentScore}</p>
            </div>
          </div>

          {finished ? (
            <div className={`rounded-2xl p-6 text-center shadow-sm ${won ? 'bg-emerald-500 text-white' : 'bg-slate-950 text-white'}`}>
              <Trophy className="mx-auto mb-3" size={44} />
              <h2 className="text-4xl font-black">{won ? 'Menang' : 'Kalah'}</h2>
              <p className="mt-2 font-bold opacity-90">
                {won ? 'Kamu berhasil membentuk BINGO.' : 'Lawan lebih dulu membentuk BINGO.'}
              </p>
              <button
                onClick={resetRoom}
                disabled={busy}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-black text-slate-950 disabled:opacity-60 touch-manipulation active:scale-95"
              >
                <RotateCcw size={18} />
                Main Lagi
              </button>
            </div>
          ) : null}

          {!finished && (
            <div className="space-y-3">
              <TurnIndicator isMyTurn={isMyTurn} status={room.status} opponentReady={opponentReady} />
              {room.status === 'playing' && (
                <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                  {isMyTurn ? 'Pilih satu angka di kartumu.' : 'Lawan sedang memilih angka.'}
                </p>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Progress</p>
            <div className="grid grid-cols-5 gap-2">
              {'BINGO'.split('').map((letter, index) => (
                <div
                  key={letter}
                  className={[
                    'grid h-12 place-items-center rounded-xl text-xl font-black',
                    index < myProgress ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400',
                  ].join(' ')}
                >
                  {letter}
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm font-bold text-slate-600">
              {myProgress}/5 garis lengkap
            </p>
          </div>

          {room.lastCalledNumber && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-center">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-sky-700">Angka dipilih terakhir</p>
              <p className="mt-1 text-6xl font-black text-sky-950">{room.lastCalledNumber}</p>
            </div>
          )}

          {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</p>}

          <BingoCard
            card={myCard}
            marks={myMarks}
            calledHistory={room.calledHistory || []}
            onSelectNumber={selectNumber}
            disabled={finished || room.status !== 'playing' || busy}
            isMyTurn={isMyTurn}
            completedLines={myCompletedLines}
          />
        </section>

        <CalledHistory numbers={room.calledHistory || []} />
      </div>
    </Layout>
  );
}
