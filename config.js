// Centralized configuration from environment variables.
// Single source of truth for all runtime knobs.

function loadConfig() {
  const progressFile = process.env.PROGRESS_FILE ||
    '/home/srl/Desktop/scrapper/progress-v19.json';
  return {
    searchMode: (process.env.SEARCH_MODE || 'full').toLowerCase(),
    searchTerms: process.env.SEARCH_TERMS || null,
    context: process.env.CONTEXT || 'v19',
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/apr_scraper',
    wafCooldown: parseInt(process.env.WAF_COOLDOWN) || 120,
    progressFile,
    registarId: parseInt(process.env.REGISTAR_ID) || 0,
    maxPerSearch: parseInt(process.env.MAX_PER_SEARCH) || 80,
  };
}

module.exports = { loadConfig };
