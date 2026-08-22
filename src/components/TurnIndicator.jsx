export default function TurnIndicator({ isMyTurn, status, opponentReady }) {
  if (status === 'waiting') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
        Menunggu pemain lain bergabung...
      </div>
    );
  }

  if (!opponentReady) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
        Sinkronisasi pemain...
      </div>
    );
  }

  return (
    <div className={`rounded-xl px-4 py-3 text-sm font-black ${isMyTurn ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white'}`}>
      {isMyTurn ? 'Giliranmu' : 'Menunggu giliran lawan'}
    </div>
  );
}
