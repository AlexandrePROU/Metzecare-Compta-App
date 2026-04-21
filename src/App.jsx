import { useState, useEffect, useMemo, useCallback } from 'react';
import { LayoutDashboard, Tag, ListOrdered, Download, RefreshCw } from 'lucide-react';

import Header from './components/Header.jsx';
import MonthPicker from './components/MonthPicker.jsx';
import TabNav from './components/TabNav.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import BankGroupCard from './components/BankGroupCard.jsx';
import CategoryTable from './components/CategoryTable.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import LoadingOverlay from './components/LoadingOverlay.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';

import { fetchBankAccounts, fetchTransactions } from './services/api.js';
import {
  computeGlobalStats,
  computeAccountStats,
  computeBankGroupStats,
  computeCategoryStats,
} from './utils/stats.js';
import { exportToExcel } from './utils/export.js';

// Default: previous month
function getDefaultMonth() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

const MONTH_NAMES = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const TABS = [
  { id: 'overview',      label: 'Comptes',      icon: LayoutDashboard },
  { id: 'categories',    label: 'Catégories',   icon: Tag },
  { id: 'transactions',  label: 'Transactions', icon: ListOrdered },
];

export default function App() {
  const def = getDefaultMonth();
  const [year, setYear]           = useState(def.year);
  const [month, setMonth]         = useState(def.month);
  const [tab, setTab]             = useState('overview');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedCat, setSelectedCat]   = useState(null);

  // Load bank accounts once
  useEffect(() => {
    fetchBankAccounts()
      .then(setBankAccounts)
      .catch(e => setError(e.message));
  }, []);

  // Load transactions when month/year changes
  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelectedCat(null);
    try {
      const items = await fetchTransactions(year, month);
      setTransactions(items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  function handleMonthChange(y, m) {
    setYear(y);
    setMonth(m);
  }

  // Computed stats
  const globalStats   = useMemo(() => computeGlobalStats(transactions), [transactions]);
  const accountStats  = useMemo(() => computeAccountStats(transactions, bankAccounts), [transactions, bankAccounts]);
  const bankGroups    = useMemo(() => computeBankGroupStats(accountStats, bankAccounts), [accountStats, bankAccounts]);
  const categoryStats = useMemo(() => computeCategoryStats(transactions), [transactions]);

  const monthLabel = `${MONTH_NAMES[month]}_${year}`;

  const tabsWithCounts = TABS.map(t => ({
    ...t,
    count:
      t.id === 'categories'   ? categoryStats.length :
      t.id === 'transactions' ? transactions.length :
      undefined,
  }));

  function handleCategoryClick(cat) {
    setSelectedCat(cat);
    if (cat) setTab('transactions');
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {loading && <LoadingOverlay message={`Chargement des transactions — ${MONTH_NAMES[month]} ${year}`} />}

      <Header>
        <MonthPicker
          year={year}
          month={month}
          onChange={handleMonthChange}
          disabled={loading}
        />
        <button
          onClick={loadTransactions}
          disabled={loading}
          title="Actualiser"
          className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-100 hover:bg-gray-800 disabled:opacity-40 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
        {transactions.length > 0 && (
          <button
            onClick={() => exportToExcel(transactions, bankAccounts, monthLabel)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-colors"
            title="Exporter en Excel"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export Excel</span>
          </button>
        )}
      </Header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Error */}
        <ErrorBanner error={error} onDismiss={() => setError(null)} />

        {/* Month title + summary */}
        {transactions.length > 0 && (
          <>
            <div className="flex items-baseline gap-2">
              <h1 className="text-2xl font-bold text-gray-100">
                {MONTH_NAMES[month]} {year}
              </h1>
              <span className="text-gray-600 text-sm">
                {transactions.length.toLocaleString('fr-FR')} transactions
              </span>
            </div>
            <SummaryCards stats={globalStats} />
          </>
        )}

        {/* Tab navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabNav tabs={tabsWithCounts} active={tab} onChange={t => { setTab(t); if (t !== 'transactions') setSelectedCat(null); }} />
          {selectedCat && (
            <button
              onClick={() => setSelectedCat(null)}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              ✕ Filtré : {selectedCat.label}
            </button>
          )}
        </div>

        {/* Tab: Comptes */}
        {tab === 'overview' && (
          <div>
            {bankGroups.length === 0 && !loading ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {bankGroups.map(g => (
                  <BankGroupCard key={g.establishmentId ?? g.name} group={g} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Catégories */}
        {tab === 'categories' && (
          <div>
            {categoryStats.length === 0 && !loading ? (
              <EmptyState />
            ) : (
              <CategoryTable categories={categoryStats} onSelectCategory={handleCategoryClick} />
            )}
          </div>
        )}

        {/* Tab: Transactions */}
        {tab === 'transactions' && (
          <div>
            {transactions.length === 0 && !loading ? (
              <EmptyState />
            ) : (
              <TransactionTable
                transactions={transactions}
                bankAccounts={bankAccounts}
                filterCategory={selectedCat?.label ?? null}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card p-12 flex flex-col items-center justify-center text-center gap-3">
      <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center">
        <ListOrdered size={20} className="text-gray-600" />
      </div>
      <p className="text-gray-500">Aucune donnée pour ce mois</p>
      <p className="text-gray-700 text-xs">Sélectionnez un autre mois ou vérifiez votre connexion.</p>
    </div>
  );
}
