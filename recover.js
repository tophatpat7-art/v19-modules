// WAF/session recovery: cooldown + browser re-init with exponential backoff.

const { sleep } = require('./utils');
const { createBrowser } = require('./browser');
const { performSearch } = require('./search');
const { generateSearchTerms } = require('./terms');

async function recoverSession(state, config, searchIdx, resumeIdx) {
  let retries = 0;
  const maxRetries = 5;
  let cooldown = config.wafCooldown * 1000;
  const allTerms = generateSearchTerms(config);
  while (retries < maxRetries) {
    console.log('\n⏳ Waiting ' + (cooldown / 1000) + 's cooldown (attempt ' + (retries + 1) + '/' + maxRetries + ')...');
    await sleep(cooldown);
    console.log('🔄 Re-creating browser context...');
    try {
      const term = allTerms[searchIdx];
      await createBrowser(state);
      const rows = await performSearch(state.page, term, config);
      if (rows && rows.length >= 1) {
        console.log('  ✅ Recovered! Resuming from row ' + (resumeIdx + 1));
        return { rows, idx: resumeIdx };
      }
    } catch (e) {
      console.log('  ❌ Re-init failed: ' + e.message.substring(0, 80));
    }
    retries++;
    cooldown = Math.min(cooldown * 1.5, 600000);
  }
  console.log('\n⛔ WAF still blocking after ' + maxRetries + ' retries.');
  return null;
}

module.exports = { recoverSession };
