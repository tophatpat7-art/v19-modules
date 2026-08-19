// Pure search-term generation. Data lists live in ../data/*.json.

const names = require('../data/names.json');
const suffixes = require('../data/suffixes.json');
const cities = require('../data/cities.json');
const CHARS = 'abćčdeefghijklmnoprsštuvž';

function generateSearchTerms(config) {
  if (config.searchTerms) {
    const explicit = new Set();
    config.searchTerms.split(',').map(s => s.trim()).forEach(t => explicit.add(t));
    return Array.from(explicit);
  }
  const terms = new Set();
  const mode = config.searchMode;
  if (mode === 'names' || mode === 'full') names.forEach(n => terms.add(n));
  if (mode === 'prefixes' || mode === 'full') {
    for (const a of CHARS) for (const b of CHARS) terms.add(a + b);
  }
  if (mode === 'cities' || mode === 'full') cities.forEach(c => terms.add(c));
  suffixes.forEach(s => terms.add(s));
  return Array.from(terms).sort();
}

module.exports = { generateSearchTerms };
