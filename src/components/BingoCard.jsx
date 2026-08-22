export default function BingoCard({
  card,
  marks,
  calledHistory,
  onSelectNumber,
  disabled,
  isMyTurn,
  completedLines = [],
}) {
  const called = new Set(calledHistory);

  return (
    <section className="w-full">
      <div className="relative grid grid-cols-5 gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-sm sm:gap-2 sm:p-3">
        {card.map((value, index) => {
          const rowIndex = Math.floor(index / 5);
          const columnIndex = index % 5;
          const marked = marks[index];
          const isCalled = called.has(value);
          const canSelect = !disabled && isMyTurn && !isCalled;

          return (
            <button
              key={`${rowIndex}-${columnIndex}`}
              type="button"
              disabled={!canSelect}
              onClick={() => onSelectNumber(value)}
              className={[
                'relative grid aspect-square place-items-center overflow-hidden rounded-lg border text-lg font-extrabold transition sm:text-2xl touch-manipulation active:scale-95',
                marked ? 'border-rose-300 bg-rose-50 text-rose-900' : '',
                !marked && canSelect ? 'border-sky-300 bg-sky-50 text-sky-950 hover:-translate-y-0.5 hover:bg-sky-100 hover:shadow-md' : '',
                !marked && !canSelect ? 'border-slate-200 bg-slate-50 text-slate-600' : '',
                !canSelect ? 'cursor-default' : '',
              ].join(' ')}
              aria-label={`Pilih angka ${value}`}
            >
              <span className={marked ? 'opacity-50' : ''}>{value}</span>
              {marked && (
                <span className="pointer-events-none absolute inset-2 grid place-items-center text-5xl font-black leading-none text-rose-500">
                  X
                </span>
              )}
            </button>
          );
        })}

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {completedLines.map((line) => {
            const coords =
              line.type === 'row'
                ? { x1: 4, y1: (line.row + 0.5) * 20, x2: 96, y2: (line.row + 0.5) * 20 }
                : line.type === 'col'
                ? { x1: (line.col + 0.5) * 20, y1: 4, x2: (line.col + 0.5) * 20, y2: 96 }
                : line.diag === 'main'
                ? { x1: 4, y1: 4, x2: 96, y2: 96 }
                : { x1: 96, y1: 4, x2: 4, y2: 96 };

            return (
              <line
                key={`${line.type}-${line.row ?? line.col ?? line.diag}`}
                {...coords}
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
}
