// Open a row's detail view: click the row button, then walk the detail tabs.

const { sleep } = require('./utils');

async function openRowDetail(state, maticniBroj) {
  await state.page.evaluate((mb) => {
    const rows = document.querySelectorAll('table tr');
    for (const row of rows) {
      const cells = row.querySelectorAll('td');
      if (cells[0] && cells[0].innerText.trim() === mb) {
        const btn = row.querySelector('button');
        if (btn) btn.click();
        break;
      }
    }
  }, maticniBroj);
  let waits = 0;
  while (waits < 15 && !state.sessionExpired) { await sleep(1000); waits++; }
  if (state.sessionExpired) throw new Error('Session expired');
  await clickTabs(state);
}

async function clickTabs(state) {
  const tabs = ['Пословни подаци', 'Подаци о адресама', 'Контакт подаци'];
  for (const tabName of tabs) {
    await state.page.evaluate((name) => {
      const btns = document.querySelectorAll('button');
      for (const b of btns) { if ((b.textContent || '').trim().includes(name)) { b.click(); break; } }
    }, tabName);
    await sleep(2500);
    if (state.sessionExpired) throw new Error('Session expired');
  }
}

module.exports = { openRowDetail };
