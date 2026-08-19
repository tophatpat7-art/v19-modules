// Parse the four intercepted API payloads into a flat lookup.

function parseApiPayloads(intercepted) {
  const out = {};
  for (const [url, body] of Object.entries(intercepted)) {
    let parsed;
    try { parsed = JSON.parse(body); } catch { continue; }
    if (url.includes('/PoslovniPodaci')) out.pp = parsed;
    else if (url.includes('/KontaktPodaci')) out.kp = parsed;
    else if (url.includes('/PodaciOAdresama')) out.pa = parsed;
    else if (url.includes('/details/')) out.detail = parsed;
  }
  return out;
}

module.exports = { parseApiPayloads };
