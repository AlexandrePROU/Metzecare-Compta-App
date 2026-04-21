import * as XLSX from 'xlsx';
import { computeAccountStats, computeCategoryStats, parseAmount } from './stats.js';

export function exportToExcel(transactions, bankAccounts, monthLabel) {
  const wb = XLSX.utils.book_new();

  // ── Feuille 1 : Résumé par compte ────────────────────────────────────────
  const accountStats = computeAccountStats(transactions, bankAccounts);
  const accountRows = accountStats.map(s => ({
    'Compte': s.account.name,
    'Devise': s.account.currency,
    'Entrées (€)': +s.totalIn.toFixed(2),
    'Sorties (€)': +s.totalOut.toFixed(2),
    'Solde net (€)': +(s.totalIn + s.totalOut).toFixed(2),
    'Nb transactions': s.transactions.length,
  }));
  const ws1 = XLSX.utils.json_to_sheet(accountRows);
  applyColumnWidths(ws1, [30, 8, 15, 15, 15, 18]);
  XLSX.utils.book_append_sheet(wb, ws1, 'Par compte');

  // ── Feuille 2 : Par catégorie ────────────────────────────────────────────
  const catStats = computeCategoryStats(transactions);
  const catRows = catStats.map(s => ({
    'Catégorie': s.label,
    'Nb transactions': s.transactions.length,
    'Total débit (€)': +s.totalDebit.toFixed(2),
    'Total crédit (€)': +s.totalCredit.toFixed(2),
    'Solde net (€)': +(s.totalCredit - s.totalDebit).toFixed(2),
  }));
  const ws2 = XLSX.utils.json_to_sheet(catRows);
  applyColumnWidths(ws2, [35, 18, 16, 16, 16]);
  XLSX.utils.book_append_sheet(wb, ws2, 'Par catégorie');

  // ── Feuille 3 : Toutes les transactions ──────────────────────────────────
  const accountMap = Object.fromEntries(bankAccounts.map(a => [a.id, a.name]));
  const txRows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(tx => ({
      'Date': tx.date,
      'Compte': accountMap[tx.bank_account?.id] ?? `#${tx.bank_account?.id}`,
      'Libellé': tx.label?.replace(/\n/g, ' — ').trim(),
      'Montant (€)': parseAmount(tx.amount),
      'Catégorie': (tx.categories?.[0]?.label ?? 'Non catégorisé').trim(),
      'Devise': tx.currency,
    }));
  const ws3 = XLSX.utils.json_to_sheet(txRows);
  applyColumnWidths(ws3, [12, 28, 55, 14, 35, 8]);
  XLSX.utils.book_append_sheet(wb, ws3, 'Transactions');

  XLSX.writeFile(wb, `METZE_Finance_${monthLabel}.xlsx`);
}

function applyColumnWidths(ws, widths) {
  ws['!cols'] = widths.map(w => ({ wch: w }));
}
