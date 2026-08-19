// Process one result row: open detail, intercept APIs, build + save record.

const { openRowDetail } = require('./row-flow');
const { parseApiPayloads } = require('./detail-apis');
const { extractDomData } = require('./detail-dom');
const { buildRecord } = require('./record');
const { upsert } = require('./db-queries');
const { saveProgress } = require('./progress');
const { navBack } = require('./row-nav');

async function processOneRow(state, config, term, rowInfo, idx, progress) {
  state.intercepted = {};
  await openRowDetail(state, rowInfo.maticniBroj);
  if (state.sessionExpired) throw new Error('Session expired');
  const api = parseApiPayloads(state.intercepted);
  const dom = await extractDomData(state.page);
  const rec = buildRecord(rowInfo, api, dom, config);
  await upsert(state, rec);
  progress.terms[term] = { resumeIdx: idx + 1 };
  progress.totalDone = (progress.totalDone || 0) + 1;
  saveProgress(config.progressFile, progress);
  const parts = [];
  if (rec.sifraDelatnosti) parts.push('📊' + rec.sifraDelatnosti);
  if (rec.opisDelatnosti) parts.push('📝' + rec.opisDelatnosti.substring(0, 25));
  if (rec.tekuciRacun) parts.push('🏦' + rec.tekuciRacun.substring(0, 25));
  if (rec.email) parts.push('📧' + rec.email);
  if (rec.phone) parts.push('📞' + rec.phone);
  console.log('  APIs: ' + Object.keys(state.intercepted).length + ' | ' + (parts.length ? parts.join(' | ') : 'basic only'));
  await navBack(state);
}

module.exports = { processOneRow };
