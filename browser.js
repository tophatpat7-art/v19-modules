// Browser lifecycle + API response interception.

const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);

async function createBrowser(state) {
  if (state.ctx) { try { await state.ctx.close(); } catch {} }
  state.ctx = await chromium.launchPersistentContext('', {
    headless: false, slowMo: 50,
    viewport: { width: 1280, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  state.page = await state.ctx.newPage();
  state.intercepted = {};
  state.sessionExpired = false;
  state.page.on('response', async (response) => {
    const url = response.url();
    if (state.sessionExpired) return;
    if (url.includes('/api/details/')) {
      try { state.intercepted[url] = await response.text(); } catch {}
    }
    if ((response.status() === 401 || response.status() === 403) && url.includes('/api/')) {
      try {
        const body = await response.text();
        if (body.includes('sesija') || body.includes('Sesija') || body.includes('session')) {
          state.sessionExpired = true;
        }
      } catch {}
    }
  });
  return state.page;
}

async function closeBrowser(state) {
  if (state.ctx) { try { await state.ctx.close(); } catch {} state.ctx = null; }
}

module.exports = { createBrowser, closeBrowser };
