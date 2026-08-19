// Perform a full search: navigate, fill term, apply filters, run, extract rows.

const { sleep } = require('./utils');
const { createBrowser, closeBrowser } = require('./browser');
const { saveProgress } = require('./progress');
const { applyFilters } = require('./search-filters');
const { extractRows } = require('./search-extract');

async function performSearch(page, term, config) {
  console.log('  Loading search page...');
  await page.goto('https://pretraga.apr.gov.rs/search', { waitUntil: 'networkidle', timeout: 30000 });
  await sleep(5000);

  const input = await page.$('input[type="text"]');
  if (!input) { console.log('❌ No input'); return []; }
  await input.fill(term);
  await sleep(2000);

  await applyFilters(page, config.registarId);

  const searchBtns = await page.$$('button');
  for (const btn of searchBtns) {
    const t = (await btn.textContent()).trim();
    if (t === 'Претражи') { await btn.click(); break; }
  }
  await sleep(8000);

  return extractRows(page, config.maxPerSearch);
}

module.exports = { performSearch, searchTerm };

// Fresh-term search: new browser, run search, mark done if empty.
async function searchTerm(state, config, term, progress) {
  console.log('--- Search: "' + term + '" ---');
  await createBrowser(state);
  const rows = await performSearch(state.page, term, config);
  if (!rows || rows.length < 1) {
    console.log('❌ No results for "' + term + '"');
    progress.terms[term] = 'done';
    saveProgress(config.progressFile, progress);
    await closeBrowser(state);
    await sleep(10000);
    return null;
  }
  return rows;
}
