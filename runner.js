// Top-level orchestration: connect, flush pending, run terms, stats, cleanup.

const { connectDb } = require('./db');
const { generateSearchTerms } = require('./terms');
const { runTerms } = require('./runner-terms');
const { finalize } = require('./runner-stats');
const { flushPendingSaves } = require('./progress');

async function run(config) {
  console.log('=== APR Scraper v19 (Systematic, mode=' + config.searchMode + ') ===\n');

  const conn = await connectDb(config);
  const state = {
    client: null, db: null, ctx: null, page: null,
    intercepted: {}, sessionExpired: false, pending: [],
  };
  if (conn.collection) {
    state.client = conn.client;
    state.db = conn.collection;
    console.log('✅ MongoDB connected\n');
  } else {
    console.log('⚠️ No MongoDB: ' + (conn.error || 'unknown') + '\n');
  }

  const flushed = await flushPendingSaves(state);
  if (flushed > 0) console.log('♻️ Re-saved ' + flushed + ' pending record(s)');

  const allTerms = generateSearchTerms(config);
  console.log('📊 Generated ' + allTerms.length + ' search terms');
  console.log('   Mode: ' + config.searchMode);
  console.log('   Context: ' + config.context);
  console.log('   Registar ID: ' + config.registarId);
  console.log('   Progress file: ' + config.progressFile);

  await runTerms(state, config, allTerms);

  await finalize(state, config);
}

module.exports = { run };
