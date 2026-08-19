// Extract key/value pairs from the detail page DOM (td pairs).

async function extractDomData(page) {
  try {
    return await page.evaluate(() => {
      const result = {};
      const tds = document.querySelectorAll('td');
      for (let j = 0; j < tds.length; j += 2) {
        const key = (tds[j] ? tds[j].innerText.trim() : '');
        const val = (tds[j + 1] ? tds[j + 1].innerText.trim() : '');
        if (key && val) result[key] = val;
      }
      return result;
    });
  } catch { return {}; }
}

module.exports = { extractDomData };
