import { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { fmt, parseAmount } from '../utils/stats.js';

const PAGE_SIZE = 50;

export default function TransactionTable({ transactions, bankAccounts, filterCategory }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const accountMap = useMemo(
    () => Object.fromEntries(bankAccounts.map(a => [a.id, a.name])),
    [bankAccounts]
  );

  const filtered = useMemo(() => {
    let list = transactions;
    if (filterCategory) {
      list = list.filter(tx =>
        (tx.categories ?? []).some(c => c.label.trim() === filterCategory)
      );
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(tx =>
        tx.label?.toLowerCase().includes(q) ||
        tx.date?.includes(q) ||
        accountMap[tx.bank_account?.id]?.toLowerCase().includes(q) ||
        (tx.categories?.[0]?.label ?? '').toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, query, filterCategory, accountMap]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleQuery(v) {
    setQuery(v);
    setPage(1);
  }

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="card-header flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <Search size={14} className="text-gray-500 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher libellé, date, compte…"
            value={query}
            onChange={e => handleQuery(e.target.value)}
            className="bg-transparent text-sm text-gray-300 placeholder-gray-600 outline-none flex-1"
          />
          {query && (
            <button onClick={() => handleQuery('')} className="text-gray-600 hover:text-gray-400">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          {filterCategory && (
            <span className="px-2 py-1 bg-blue-900/30 text-blue-400 rounded-full border border-blue-800/50">
              {filterCategory}
            </span>
          )}
          <span>{filtered.length.toLocaleString('fr-FR')} transaction{filtered.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/40">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Date</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Compte</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Libellé</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Catégorie</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Montant</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-600 text-sm">
                  Aucune transaction trouvée
                </td>
              </tr>
            ) : pageItems.map(tx => {
              const amount = parseAmount(tx.amount);
              const catLabel = tx.categories?.[0]?.label?.trim() ?? 'Non catégorisé';
              const label = tx.label?.replace(/\n/g, ' — ').trim() ?? '—';
              return (
                <tr key={tx.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3 text-gray-500 tabular-nums text-xs whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap max-w-[160px]">
                    <span className="truncate block">{accountMap[tx.bank_account?.id] ?? `#${tx.bank_account?.id}`}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-300 max-w-xs">
                    <span className="truncate block" title={label}>{label}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-[200px]">
                    <span className="truncate block">{catLabel}</span>
                  </td>
                  <td className={`px-4 py-3 text-right tabular-nums font-semibold whitespace-nowrap ${amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {fmt(amount, { sign: true })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
          <span>Page {page} / {totalPages}</span>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${
                    p === page ? 'bg-gray-700 text-gray-100' : 'hover:bg-gray-800 text-gray-600'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            {totalPages > 10 && <span className="self-center px-1">…</span>}
          </div>
        </div>
      )}
    </div>
  );
}
