import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { fmt } from '../utils/stats.js';

const COLOR_MAP = {
  emerald: { badge: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20', bar: 'bg-emerald-500', dot: 'bg-emerald-400' },
  blue:    { badge: 'bg-blue-400/10 text-blue-400 border-blue-400/20',       bar: 'bg-blue-500',    dot: 'bg-blue-400'    },
  violet:  { badge: 'bg-violet-400/10 text-violet-400 border-violet-400/20', bar: 'bg-violet-500',  dot: 'bg-violet-400'  },
  amber:   { badge: 'bg-amber-400/10 text-amber-400 border-amber-400/20',    bar: 'bg-amber-500',   dot: 'bg-amber-400'   },
  gray:    { badge: 'bg-gray-700/50 text-gray-400 border-gray-700',          bar: 'bg-gray-500',    dot: 'bg-gray-400'    },
};

function BarRow({ label, amount, maxAbs, positive }) {
  const pct = maxAbs > 0 ? Math.abs(amount) / maxAbs * 100 : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-14 text-gray-500 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${positive ? 'bg-emerald-500' : 'bg-red-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`w-28 text-right tabular-nums font-medium ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
        {positive ? '+' : ''}{fmt(amount)}
      </span>
    </div>
  );
}

export default function BankGroupCard({ group }) {
  const [open, setOpen] = useState(false);
  const colors = COLOR_MAP[group.color] ?? COLOR_MAP.gray;
  const net = group.totalIn + group.totalOut;
  const maxAbs = Math.max(group.totalIn, Math.abs(group.totalOut));

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
            <h3 className="font-semibold text-gray-100">{group.name}</h3>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${colors.badge}`}>
            {group.txCount} tx
          </span>
        </div>

        {/* Bars */}
        <div className="space-y-2">
          <BarRow label="Entrées" amount={group.totalIn} maxAbs={maxAbs} positive />
          <BarRow label="Sorties" amount={group.totalOut} maxAbs={maxAbs} positive={false} />
        </div>

        {/* Net */}
        <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between">
          <span className="text-xs text-gray-500">Solde net</span>
          <span className={`text-base font-bold tabular-nums ${net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {fmt(net, { sign: true })}
          </span>
        </div>
      </div>

      {/* Sub-accounts toggle */}
      {group.accounts.length > 1 && (
        <>
          <button
            onClick={() => setOpen(o => !o)}
            className="w-full flex items-center justify-between px-5 py-2.5 border-t border-gray-800 text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800/50 transition-colors"
          >
            <span>{group.accounts.length} compte{group.accounts.length > 1 ? 's' : ''}</span>
            {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          {open && (
            <div className="border-t border-gray-800 divide-y divide-gray-800/60">
              {group.accounts.map(s => (
                <div key={s.account.id} className="px-5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-gray-800/30">
                  <span className="text-gray-400 truncate">{s.account.name}</span>
                  <div className="flex gap-4 shrink-0">
                    <span className="text-emerald-400/80 tabular-nums">{fmt(s.totalIn)}</span>
                    <span className="text-red-400/80 tabular-nums">{fmt(s.totalOut)}</span>
                    <span className={`font-medium tabular-nums ${(s.totalIn + s.totalOut) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {fmt(s.totalIn + s.totalOut, { sign: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
