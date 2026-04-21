const BASE = '/api';

async function fetchJSON(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function fetchBankAccounts() {
  const data = await fetchJSON(`${BASE}/bank-accounts`);
  return data.items ?? [];
}

export async function fetchTransactions(year, month, bankAccountId = null) {
  let url = `${BASE}/transactions?year=${year}&month=${month}`;
  if (bankAccountId) url += `&bank_account_id=${bankAccountId}`;
  const data = await fetchJSON(url);
  return data.items ?? [];
}
