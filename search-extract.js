// Extract result-table rows from the search results page.

async function extractRows(page, maxRows) {
  const allRows = await page.evaluate(() => {
    const results = [];
    const rows = document.querySelectorAll('table tr');
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const cells = row.querySelectorAll('td');
      results.push({
        maticniBroj: cells[0] ? cells[0].innerText.trim() : '',
        name: cells[1] ? cells[1].innerText.trim() : '',
        form: cells[2] ? cells[2].innerText.trim() : '',
        status: cells[3] ? cells[3].innerText.trim() : '',
      });
    }
    return results;
  });
  return allRows.slice(0, maxRows);
}

module.exports = { extractRows };
