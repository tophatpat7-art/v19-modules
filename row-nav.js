// Navigate back from the detail view to the search results and sanity-check.

const { sleep } = require('./utils');

async function navBack(state) {
  if (state.sessionExpired) return;
  try {
    await state.page.goBack();
    await sleep(3000);
  } catch { state.sessionExpired = true; }
  if (!state.sessionExpired) {
    const rowCount = await state.page.evaluate(() => document.querySelectorAll('table tr').length);
    if (rowCount < 2) {
      state.sessionExpired = true;
      console.log('  ⚠️ goBack returned blank/WAF page, re-init needed');
    }
  }
}

module.exports = { navBack };
