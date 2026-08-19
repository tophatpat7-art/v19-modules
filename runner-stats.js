// Final per-field stats via countDocuments (no full-collection toArray).

const { sleep } = require('./utils');
const { closeBrowser } = require('./browser');

async function printFinalStats(state, config) {
  if (!state.db) return;
  const c = state.db;
  const ctx = { context: config.context };
  const total = await c.countDocuments(ctx);

  const qPib = { context: config.context }; qPib.pib = { $nin: [null, 'N/A'] };
  const qSifra = { context: config.context }; qSifra.sifraDelatnosti = { $ne: null };
  const qBank = { context: config.context }; qBank.tekuciRacun = { $ne: null };
  const qEmail = { context: config.context }; qEmail.email = { $ne: null };
  const qPhone = { context: config.context, $or: [{ phone: { $ne: null } }, { phone2: { $ne: null } }] };

  const hasPib = await c.countDocuments(qPib);
  const hasSifra = await c.countDocuments(qSifra);
  const hasBank = await c.countDocuments(qBank);
  const hasEmail = await c.countDocuments(qEmail);
  const hasPhone = await c.countDocuments(qPhone);

  console.log('========================================');
  console.log('FINAL STATS (context: ' + config.context + ')');
  console.log('  Total:   ' + total);
  console.log('  PIB:     ' + hasPib);
  console.log('  Activity:' + hasSifra);
  console.log('  Bank:    ' + hasBank);
  console.log('  Email:   ' + hasEmail);
  console.log('  Phone:   ' + hasPhone);
  console.log('========================================');
}

module.exports = { printFinalStats, finalize };

// End-of-run cleanup: stats, graceful close.
async function finalize(state, config) {
  if (state.db) {
    await sleep(2000);
    await printFinalStats(state, config);
  }
  console.log('\nClosing in 10s...');
  await sleep(10000);
  await closeBrowser(state);
  if (state.client) await state.client.close();
  console.log('👋 Done');
}
