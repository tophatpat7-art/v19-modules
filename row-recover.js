// Handle a WAF/session expiry mid-row-loop: recover + re-map resume index.

const { recoverSession } = require('./recover');
const { remapResume } = require('./recover-remap');
const { isSaved } = require('./db-queries');
const { saveProgress } = require('./progress');

async function handleExpired(state, config, term, searchIdx, idx, allRows, savedBeids, progress) {
  const failedRow = allRows[idx];
  const recovered = await recoverSession(state, config, searchIdx, idx);
  if (!recovered) return { termFailed: true };
  const newRows = recovered.rows;
  const newIdx = remapResume(newRows, failedRow, savedBeids);
  for (const r of newRows) {
    if (await isSaved(state, r.maticniBroj)) savedBeids.add(r.maticniBroj);
  }
  progress.terms[term] = { resumeIdx: newIdx };
  saveProgress(config.progressFile, progress);
  return { termFailed: false, rows: newRows, idx: newIdx };
}

module.exports = { handleExpired };
