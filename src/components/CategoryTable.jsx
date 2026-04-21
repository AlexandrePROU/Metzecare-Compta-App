import { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { fmt } from '../utils/stats.js';

export default function CategoryTable({ categories, onSelectCategory }) {
  const [sortKey, setSortKey] = useState('totalDebit');
  const [sortDir, setSortDir] = useState('desc');
  const [selected, setSelected] = useState(null);

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function handleRowClick(cat) {
    const next = selected === cat.label ? null : cat.label;
    setSelected(next);
    onSelectCategory?.(next ? cat : null);
  }

  const sorted = [...categories].sort((a, b) => {
    let va, vb;
    if (sortKey === 'net')       { va = a.totalCredit - a.totalDebit; vb = b.totalCredit - b.totalDebit; }
    else if (sortKey === 'count') { va = a.transactions.length; vb = b.transactions.length; }
    else                          { va = a[sortKey] ?? 0; vb = b[sortKey] ?? 0; }
    return sortDir === 'asc' ? va - vb : vb - va;
  });

  const maxDebit = Math.max(...categories.map(c => c.totalDebit), 1);

  function SortIcon({ col }) {
    if (sortKey !== col) return <ChevronDown size={12} className="text-gray-600" />;
    return sortDir === 'asc'
      ? <ChevronUp size={12} className="text-gray-400" />
      : <ChevronDown size={12} className="text-gray-400" />;
  }

  function Th({ col, children, right }) {
    return (
      <th
        onClick={() => handleSort(col)}
        className={`px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-gray-300 transition-colors whitespace-nowrap ${right ? 'text-right' : 'text-left'}`}
      >
        <span className="inline-flex items-center gap-1">
          {children}
          <SortIcon col={col} />
        </span>
      </th>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="card-header flex items-center justify-between">
        <h2 className="font-semibold text-gray-200">Par catégorie</h2>
        <span className="text-xs text-gray-600">{categories.length} catégorie{categories.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/40">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left w-8">#</th>
              <Th col="label">Catégorie</Th>
              <Th col="count" right>Nb tx</Th>
              <Th col="totalDebit" right>Débit</Th>
              <Th col="totalCredit" right>Crédit</Th>
              <Th col="net" right>Solde net</Th>
              <th className="px-4 py-3 text-xs text-gray-500 uppercase">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {sorted.map((cat, i) => {
              const net = cat.totalCredit - cat.totalDebit;
              const isSelected = selected === cat.label;
              const barPct = Math.min(100, (cat.totalDebit / maxDebit) * 100);

              return (
                <tr
                  key={cat.label}
                  onClick={() => handleRowClick(cat)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-900/20 border-l-2 border-l-blue-500'
                      : 'hover:bg-gray-800/40'
                  }`}
                >
                  <td className="px-4 py-3 text-gray-600 text-xs">{i + 1}</td>
                  <td className="px-4 py-3 text-gray-300 font-medium max-w-xs">
                    <span className="truncate block">{cat.label}</span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-400">
                    {cat.transactions.length}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-red-400 font-medium">
                    {cat.totalDebit > 0 ? '−' + fmt(cat.totalDebit) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-emerald-400 font-medium">
                    {cat.totalCredit > 0 ? fmt(cat.totalCredit) : '—'}
                  </td>
                  <td className={`px-4 py-3 text-right tabular-nums font-semibold ${net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {fmt(net, { sign: true })}
                  </td>
                  <td className="px-4 py-3 w-32">
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${net >= 0 ? 'bg-emerald-500/70' : 'bg-red-500/70'}`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
