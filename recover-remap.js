// Re-map a failed row index into the post-recovery result set.

function remapResume(newRows, failedRow, savedBeids) {
  let newIdx = 0;
  if (failedRow && failedRow.maticniBroj) {
    for (let ni = 0; ni < newRows.length; ni++) {
      if (newRows[ni].maticniBroj === failedRow.maticniBroj) { newIdx = ni; break; }
    }
    if (!(newRows[newIdx] && newRows[newIdx].maticniBroj === failedRow.maticniBroj)) {
      newIdx = 0;
      for (let ni = 0; ni < newRows.length; ni++) {
        if (savedBeids.has(newRows[ni].maticniBroj)) { newIdx = ni + 1; }
        else break;
      }
    }
  }
  return newIdx;
}

module.exports = { remapResume };
