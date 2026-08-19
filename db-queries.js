// Collection-level queries: dedupe check + upsert with pending fallback.

async function isSaved(state, beid) {
  if (!state.db) return false;
  try { return !!(await state.db.findOne({ beid })); }
  catch { return false; }
}

async function upsert(state, rec) {
  if (!state.db) { enqueue(state, rec); return; }
  try {
    await state.db.updateOne({ beid: rec.beid }, { $set: rec }, { upsert: true });
  } catch (e) {
    console.log('  ⚠️ save error: ' + e.message);
    enqueue(state, rec);
  }
}

function enqueue(state, rec) {
  const { enqueuePending } = require('./progress');
  state.pending.push(rec);
  enqueuePending(rec);
}

module.exports = { isSaved, upsert };
