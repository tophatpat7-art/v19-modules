// Small async timing helpers.

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function delay(min, max) {
  return sleep(Math.floor(Math.random() * (max - min)) + min);
}

module.exports = { sleep, delay };
