// ─── Bank establishment labels ────────────────────────────────────────────────

export const BANK_INFO = {
  65:   { name: 'BNP Paribas', short: 'BNP',       color: 'emerald' },
  99:   { name: 'CIC',         short: 'CIC',        color: 'blue'    },
  461:  { name: 'Pennylane',   short: 'Pennylane',  color: 'violet'  },
  2640: { name: 'Ebury',       short: 'Ebury',      color: 'amber'   },
};

export function getBankInfo(establishmentId) {
  return BANK_INFO[establishmentId] ?? { name: `Banque #${establishmentId}`, short: `#${establishmentId}`, color: 'gray' };
}

// ─── Amount helpers ───────────────────────────────────────────────────────────

export function parseAmount(value) {
  return parseFloat(value ?? '0') || 0;
}

export function fmt(amount, { sign = false, decimals = 2 } = {}) {
  const abs = Math.abs(amount);
  const str = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  if (sign) return (amount >= 0 ? '+' : '−') + ' ' + str + ' €';
  return (amount < 0 ? '−' : '') + str + ' €';
}

// ─── Stats per account ────────────────────────────────────────────────────────

export function computeAccountStats(transactions, bankAccounts) {
  const accountMap = Object.fromEntries(bankAccounts.map(a => [a.id, a]));

  const byAccount = {};

  for (const tx of transactions) {
    const accountId = tx.bank_account?.id;
    if (!accountId) continue;

    if (!byAccount[accountId]) {
      byAccount[accountId] = {
        account: accountMap[accountId] ?? { id: accountId, name: `Compte #${accountId}`, currency: 'EUR' },
        transactions: [],
        totalIn: 0,
        totalOut: 0,
      };
    }

    const s = byAccount[accountId];
    s.transactions.push(tx);
    const amount = parseAmount(tx.amount);
    if (amount >= 0) s.totalIn += amount;
    else s.totalOut += amount;
  }

  return Object.values(byAccount).sort((a, b) =>
    Math.abs(b.totalIn + b.totalOut) - Math.abs(a.totalIn + a.totalOut)
  );
}

// ─── Stats per bank group ─────────────────────────────────────────────────────

export function computeBankGroupStats(accountStats, bankAccounts) {
  const accountToEstab = Object.fromEntries(
    bankAccounts.map(a => [a.id, a.bank_establishment?.id])
  );

  const byGroup = {};

  for (const stat of accountStats) {
    const estabId = accountToEstab[stat.account.id];
    if (!byGroup[estabId]) {
      byGroup[estabId] = {
        ...getBankInfo(estabId),
        establishmentId: estabId,
        accounts: [],
        totalIn: 0,
        totalOut: 0,
        txCount: 0,
      };
    }
    const g = byGroup[estabId];
    g.accounts.push(stat);
    g.totalIn += stat.totalIn;
    g.totalOut += stat.totalOut;
    g.txCount += stat.transactions.length;
  }

  return Object.values(byGroup).sort((a, b) =>
    Math.abs(b.totalIn + b.totalOut) - Math.abs(a.totalIn + a.totalOut)
  );
}

// ─── Stats per category ───────────────────────────────────────────────────────

export function computeCategoryStats(transactions) {
  const byCategory = {};

  for (const tx of transactions) {
    const cats = tx.categories ?? [];
    const catLabel = cats.length > 0 ? cats[0].label.trim() : 'Non catégorisé';

    if (!byCategory[catLabel]) {
      byCategory[catLabel] = {
        label: catLabel,
        transactions: [],
        totalCredit: 0,
        totalDebit: 0,
      };
    }

    const s = byCategory[catLabel];
    s.transactions.push(tx);
    const amount = parseAmount(tx.amount);
    if (amount >= 0) s.totalCredit += amount;
    else s.totalDebit += Math.abs(amount);
  }

  return Object.values(byCategory).sort(
    (a, b) => (b.totalDebit + b.totalCredit) - (a.totalDebit + a.totalCredit)
  );
}

// ─── Global totals ────────────────────────────────────────────────────────────

export function computeGlobalStats(transactions) {
  let totalIn = 0;
  let totalOut = 0;

  for (const tx of transactions) {
    const amount = parseAmount(tx.amount);
    if (amount >= 0) totalIn += amount;
    else totalOut += amount;
  }

  return {
    totalIn,
    totalOut,
    net: totalIn + totalOut,
    count: transactions.length,
  };
}
