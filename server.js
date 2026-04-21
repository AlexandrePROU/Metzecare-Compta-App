require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const MAKE_API_TOKEN = process.env.MAKE_API_TOKEN;
const MAKE_BASE_URL = 'https://eu1.make.com/api/v2';
const SCENARIO_LIBRE_ID = 5312871; // "Pennylane API libre" — accepte { url }

if (!MAKE_API_TOKEN) {
  console.error('❌  MAKE_API_TOKEN manquant. Copiez .env.example → .env et renseignez votre token.');
  process.exit(1);
}

// ─── Make API ────────────────────────────────────────────────────────────────

async function runMakeScenario(scenarioId, input) {
  const res = await fetch(`${MAKE_BASE_URL}/scenarios/${scenarioId}/run`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${MAKE_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ responsive: true, input }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Make API ${res.status}: ${txt.slice(0, 300)}`);
  }

  return res.json();
}

function extractToolOutput(makeResult) {
  // Make responsive run: { data: { outputs: [{ bundleOrder, outputs: { tool_output } }] } }
  const bundles = makeResult?.data?.outputs;
  if (Array.isArray(bundles) && bundles.length > 0) {
    return bundles[0].outputs?.tool_output ?? bundles[0].outputs;
  }
  // Fallback formats
  return (
    makeResult?.outputs?.[0]?.tool_output ??
    makeResult?.tool_output ??
    null
  );
}

async function callPennylane(url) {
  const makeResult = await runMakeScenario(SCENARIO_LIBRE_ID, { url });
  const output = extractToolOutput(makeResult);

  if (!output) {
    throw new Error(
      'Format de réponse Make inattendu : ' + JSON.stringify(makeResult).slice(0, 400)
    );
  }

  // output = { body: {...}, headers: {...}, statusCode: 200 }
  const statusCode = output.statusCode ?? 200;
  if (statusCode >= 400) {
    throw new Error(`Pennylane API erreur ${statusCode}`);
  }

  return output.body ?? output;
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// GET /api/bank-accounts
app.get('/api/bank-accounts', async (req, res) => {
  try {
    const data = await callPennylane('/v2/bank_accounts');
    res.json(data);
  } catch (err) {
    console.error('[bank-accounts]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions?year=2026&month=3[&bank_account_id=917870]
app.get('/api/transactions', async (req, res) => {
  try {
    const { year, month, bank_account_id } = req.query;

    if (!year || !month) {
      return res.status(400).json({ error: 'Paramètres year et month requis.' });
    }

    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    const startDate = `${y}-${String(m).padStart(2, '0')}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const endDate = `${y}-${String(m).padStart(2, '0')}-${lastDay}`;

    const filter = [
      { field: 'date', operator: 'gteq', value: startDate },
      { field: 'date', operator: 'lteq', value: endDate },
    ];

    if (bank_account_id) {
      filter.push({ field: 'bank_account_id', operator: 'eq', value: parseInt(bank_account_id, 10) });
    }

    const filterStr = JSON.stringify(filter);
    let allItems = [];
    let cursor = null;
    let hasMore = true;
    let page = 0;
    const MAX_PAGES = 30;

    console.log(`[transactions] Récupération ${startDate} → ${endDate}${bank_account_id ? ` compte ${bank_account_id}` : ''}`);

    while (hasMore && page < MAX_PAGES) {
      let url = `/v2/transactions?filter=${filterStr}&page_size=100`;
      if (cursor) url += `&cursor=${cursor}`;

      const data = await callPennylane(url);

      if (Array.isArray(data.items)) {
        allItems = allItems.concat(data.items);
      }

      hasMore = data.has_more === true;
      cursor = data.next_cursor ?? null;
      page++;

      console.log(`  page ${page}: ${allItems.length} tx, has_more=${hasMore}`);

      if (hasMore) {
        // Respect Pennylane rate limit (25 req/min)
        await new Promise(r => setTimeout(r, 400));
      }
    }

    res.json({ items: allItems, total: allItems.length, pages: page });
  } catch (err) {
    console.error('[transactions]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Production static ───────────────────────────────────────────────────────

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀  Finance Dashboard — backend sur http://localhost:${PORT}`);
});
