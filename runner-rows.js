// Per-row loop: skip saved, process, save progress, handle recovery.

const { isSaved } = require('./db-queries');
const { saveProgress } = require('./progress');
const { handleExpired } = require('./row-recover');
const { processOneRow } = require('./row-process');
const { delay } = require('./utils');

async function processRows(state, config, term, rows, startIdx, progress, searchIdx) {
  let allRows = rows;
  let ok = 0, fail = 0, newRecords = 0, skipped = 0, termFailed = false;
  const savedBeids = new Set();
  for (const r of allRows) { if (await isSaved(state, r.maticniBroj)) savedBeids.add(r.maticniBroj); }

  for (let idx = startIdx; idx < allRows.length; idx++) {
    if (state.sessionExpired) {
      const r = await handleExpired(state, config, term, searchIdx, idx, allRows, savedBeids, progress);
      if (r.termFailed) { termFailed = true; break; }
      allRows = r.rows;
      idx = r.idx;
    }
    const rowInfo = allRows[idx];
    if (!rowInfo.maticniBroj) { ok++; continue; }
    if (savedBeids.has(rowInfo.maticniBroj) || await isSaved(state, rowInfo.maticniBroj)) {
      savedBeids.add(rowInfo.maticniBroj);
      skipped++; ok++;
      progress.terms[term] = { resumeIdx: idx + 1 };
      saveProgress(config.progressFile, progress);
      continue;
    }
    console.log('[' + (ok + fail + 1) + '/' + allRows.length + '] ' + rowInfo.name);
    try {
      await processOneRow(state, config, term, rowInfo, idx, progress);
      ok++; newRecords++;
      savedBeids.add(rowInfo.maticniBroj);
    } catch (e) {
      console.log('  ❌ ' + e.message.substring(0, 80));
      if (e.message.includes('Session expired') || e.message.includes('closed') || e.message.includes('Target')) {
        state.sessionExpired = true;
        continue;
      }
      fail++;
      progress.terms[term] = { resumeIdx: idx + 1 };
      progress.totalFailed = (progress.totalFailed || 0) + 1;
      saveProgress(config.progressFile, progress);
    }
    if (!state.sessionExpired) await delay(3000, 4500);
  }
  return { rows: allRows, ok, fail, newRecords, skipped, termFailed };
}

module.exports = { processRows };
