// Search-page dropdown filters (status + registar).

const { sleep } = require('./utils');

async function applyFilters(page, registarId) {
  await applyStatusFilter(page);
  if (registarId !== 0) await applyRegistarFilter(page, registarId);
  await sleep(3000);
}

async function applyStatusFilter(page) {
  const statusCtrl = page.locator('[class*="Search_dropdownControl"]').filter({ hasText: 'статус' });
  if (await statusCtrl.count() > 0) {
    await statusCtrl.first().click();
    await sleep(1000);
    const aktivn = page.locator('[role="option"]').filter({ hasText: 'Активан' });
    if (await aktivn.count() > 0) { await aktivn.first().click(); console.log('  ✅ Aktivаn selected'); }
  }
}

async function applyRegistarFilter(page, registarId) {
  const regCtrl = page.locator('[class*="Search_dropdownControl"]').filter({ hasText: 'регистар' });
  if (await regCtrl.count() > 0) {
    await regCtrl.first().click();
    await sleep(1000);
    const options = await page.locator('[role="option"]').all();
    const idMap = { 1: 'Привредних друштава', 2: 'Предузетника' };
    const target = idMap[registarId];
    if (target) {
      for (const opt of options) {
        const txt = (await opt.textContent()).trim();
        if (txt === target) { await opt.click(); console.log(`  ✅ Register: ${target}`); break; }
      }
    }
  }
}

module.exports = { applyFilters };
