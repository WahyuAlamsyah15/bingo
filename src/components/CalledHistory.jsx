export default function CalledHistory({ numbers }) {
  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-700">Riwayat</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {numbers.length}/75
        </span>
      </div>

      {numbers.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada angka dipilih.</p>
      ) : (
        <div className="grid max-h-80 grid-cols-5 gap-2 overflow-y-auto pr-1">
          {[...numbers].reverse().map((number, index) => (
            <div
              key={`${number}-${index}`}
              className="grid h-10 place-items-center rounded-lg bg-slate-100 text-sm font-black text-slate-800"
            >
              {number}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
