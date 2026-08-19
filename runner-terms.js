// Term loop: skip completed terms, resume partial terms, run search + rows.

const { loadProgress, saveProgress, logTermTick } = require('./progress');
const { closeBrowser } = require('./browser');
const { searchTerm } = require('./search');
const { processRows } = require('./runner-rows');
const { recoverSession } = require('./recover');
const { sleep } = require('./utils');

async function runTerms(state, config, allTerms) {
  const progress = loadProgress(config.progressFile, config.searchMode);
  console.log('📊 Progress file loaded\n');

  for (let searchIdx = 0; searchIdx < allTerms.length; searchIdx++) {
    const term = allTerms[searchIdx];
    logTermTick(progress, searchIdx, allTerms.length, term);
    if (progress.terms[term] === 'done') continue;

    let allRows;
    let resumeIdx = 0;
    if (progress.terms[term]) {
      resumeIdx = progress.terms[term].resumeIdx || 0;
      console.log('🔄 Resuming "' + term + '" from row ' + (resumeIdx + 1));
      const recovered = await recoverSession(state, config, searchIdx, resumeIdx);
      if (!recovered) break;
      allRows = recovered.rows;
      resumeIdx = recovered.idx;
    } else {
      allRows = await searchTerm(state, config, term, progress);
      if (!allRows) continue;
      resumeIdx = 0;
    }

    console.log('Extracted ' + allRows.length + ' rows\n');
    const res = await processRows(state, config, term, allRows, resumeIdx, progress, searchIdx);
    allRows = res.rows;
    if (!res.termFailed) progress.terms[term] = 'done';
    saveProgress(config.progressFile, progress);
    console.log('\n✅ Search "' + term + '": ' + res.ok + ' processed, ' + res.newRecords + ' new, ' + res.fail + ' failed, ' + res.skipped + ' dupes\n');
    await closeBrowser(state);
    await sleep(10000);
  }
  return progress;
}

module.exports = { runTerms };
