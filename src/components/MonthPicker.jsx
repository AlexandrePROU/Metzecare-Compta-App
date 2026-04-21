import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function MonthPicker({ year, month, onChange, disabled }) {
  function shift(delta) {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    onChange(y, m);
  }

  return (
    <div className="flex items-center gap-1 bg-gray-900 border border-gray-800 rounded-lg px-2 py-1">
      <button
        onClick={() => shift(-1)}
        disabled={disabled}
        className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-100 disabled:opacity-40 transition-colors"
        title="Mois précédent"
      >
        <ChevronLeft size={15} />
      </button>

      <div className="flex items-center gap-1.5 px-2 min-w-[150px] justify-center">
        <Calendar size={13} className="text-gray-500" />
        <span className="text-sm font-medium text-gray-200 tabular-nums">
          {MONTHS[month - 1]} {year}
        </span>
      </div>

      <button
        onClick={() => shift(+1)}
        disabled={disabled}
        className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-100 disabled:opacity-40 transition-colors"
        title="Mois suivant"
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
