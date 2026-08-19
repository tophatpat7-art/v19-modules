#!/usr/bin/env node
/**
 * APR Scraper v19 — entrypoint.
 * All logic lives in ./src modules; this file only wires config → runner.
 *
 * ENV (all handled in src/config.js):
 *   SEARCH_TERMS, SEARCH_MODE, CONTEXT, MONGO_URI, WAF_COOLDOWN,
 *   PROGRESS_FILE, REGISTAR_ID, MAX_PER_SEARCH
 */

const { loadConfig } = require('./src/config');
const { run } = require('./src/runner');

(async () => {
  const config = loadConfig();
  await run(config);
})().catch(e => { console.error(e); process.exit(1); });
