import fs from 'node:fs';

// The three passes run in the brief's order. Input is read and written as
// latin1 bytes: every pattern character is ASCII, so a one-byte string gives
// byte-for-byte identical matches and output without UTF-8 transcoding.
const KEYS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const CARDS = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

// Bit flags for the email pattern's ASCII classes:
// 1 = local part [A-Za-z0-9._%+-], 2 = domain [A-Za-z0-9.-], 4 = letter.
const CLS = new Uint8Array(256);
for (let c = 48; c <= 57; c++) CLS[c] = 1 | 2;
for (let c = 65; c <= 90; c++) CLS[c] = 1 | 2 | 4;
for (let c = 97; c <= 122; c++) CLS[c] = 1 | 2 | 4;
CLS[46] = 1 | 2; // .
CLS[95] = 1; // _
CLS[37] = 1; // %
CLS[43] = 1; // +
CLS[45] = 1 | 2; // -

// Exact equivalent of replacing /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
// with '[EMAIL]'. Candidate '@' positions are found with indexOf; the greedy
// domain scan picks the last dot that leaves at least two trailing letters.
function redactEmails(s) {
  let out = null;
  let last = 0;
  let at = s.indexOf('@');
  const n = s.length;
  while (at !== -1) {
    let start = at;
    while (start > last && (CLS[s.charCodeAt(start - 1)] & 1)) start--;
    if (start < at) {
      let j = at + 1;
      while (j < n && (CLS[s.charCodeAt(j)] & 2)) j++;
      let dot = -1;
      for (let k = j - 3; k >= at + 2; k--) {
        if (
          s.charCodeAt(k) === 46 &&
          (CLS[s.charCodeAt(k + 1)] & 4) &&
          (CLS[s.charCodeAt(k + 2)] & 4)
        ) {
          dot = k;
          break;
        }
      }
      if (dot !== -1) {
        let end = dot + 1;
        while (end < j && (CLS[s.charCodeAt(end)] & 4)) end++;
        if (out === null) out = [];
        out.push(s.slice(last, start), '[EMAIL]');
        last = end;
        at = s.indexOf('@', end);
        continue;
      }
    }
    at = s.indexOf('@', at + 1);
  }
  if (out === null) return s;
  out.push(s.slice(last));
  return out.join('');
}

function redact(text) {
  const keysDone = text.replace(KEYS, '[KEY]');
  const emailsDone = redactEmails(keysDone);
  return emailsDone.replace(CARDS, '[CARD]');
}

const inputDir = '/input';
const outputDir = '/output';
const files = fs.readdirSync(inputDir);
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
for (const file of files) {
  if (!file.endsWith('.in')) continue;
  const inputPath = `${inputDir}/${file}`;
  const outputPath = `${outputDir}/${file.slice(0, -3)}.out`;
  const text = fs.readFileSync(inputPath, 'latin1');
  fs.writeFileSync(outputPath, redact(text), 'latin1');
}
