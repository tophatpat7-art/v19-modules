// File-based progress state + pending-save queue.

const fs = require('fs');

function loadProgress(file, searchMode) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return { terms: {}, totalDone: 0, totalFailed: 0, searchMode }; }
}

function saveProgress(file, prog) {
  fs.writeFileSync(file, JSON.stringify(prog, null, 2));
}

function loadPending() {
  try { return JSON.parse(fs.readFileSync('pending-saves.json', 'utf8')); }
  catch { return []; }
}

function enqueuePending(rec) {
  const qfile = 'pending-saves.json';
  const q = loadPending();
  q.push(rec);
  fs.writeFileSync(qfile, JSON.stringify(q, null, 2));
}

function clearPending() {
  try { fs.unlinkSync('pending-saves.json'); } catch {}
}

// Log the periodic term-progress ticks (every 20/50 terms).
function logTermTick(progress, searchIdx, totalTerms, term) {
  const doneCount = Object.keys(progress.terms).filter(k => progress.terms[k] === 'done').length;
  if (progress.terms[term] === 'done') {
    if (searchIdx % 50 === 0) console.log(`\n⏭️ Term ${searchIdx}/${totalTerms} (${doneCount} done previously) — skipping completed`);
  } else if (searchIdx % 20 === 0) {
    console.log(`\n⏭️ Progress: ${doneCount}/${searchIdx} terms done`);
  }
}

// Re-save records that couldn't reach MongoDB on a previous run.
async function flushPendingSaves(state) {
  const { upsert } = require('./db-queries');
  const pending = loadPending();
  if (!state.db || pending.length === 0) return 0;
  for (const rec of pending) await upsert(state, rec);
  clearPending();
  return pending.length;
}

module.exports = { loadProgress, saveProgress, loadPending, enqueuePending, clearPending, logTermTick, flushPendingSaves };
