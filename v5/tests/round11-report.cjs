'use strict';
// Run numbered, unmodified listings with the same CPython/output/state checks as run.cjs.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { session, oracle } = require('./run.cjs');

function readCases(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const cases = new Map();
  for (const section of text.split(/^## /m)) {
    const header = /^(\d{3}) ([^\n]+)\n/.exec(section);
    if (!header) continue;
    const source = /^### 程序源码\s*\n```python\n([\s\S]*?)\n```/m.exec(section);
    if (!source || cases.has(header[1])) throw Error(`Missing or duplicate listing: ${header[1]}`);
    cases.set(header[1], { id: header[1], name: header[2], code: source[1] });
  }
  return cases;
}

async function main() {
  const [archive, report, output, selection] = process.argv.slice(2);
  if (!selection) throw Error('round11-report.cjs <archive.sb3> <report.md> <results.json> <ids,csv>');
  const cases = readCases(report);
  const selected = selection.split(',').map(id => {
    if (!cases.has(id)) throw Error(`Unknown listing: ${id}`);
    return cases.get(id);
  });
  process.env.MINIPY_MAX_MS ||= '120000';
  let sess = await session(archive);
  const results = { sha256: sess.sha256, maxMs: Number(process.env.MINIPY_MAX_MS), runs: [] };
  try {
    for (const c of selected) {
      const run = sess.run(c, oracle(c));
      const sourceSha256 = createHash('sha256').update(c.code).digest('hex');
      results.runs.push({ id: c.id, name: c.name, sourceSha256, ...run });
      fs.writeFileSync(output, JSON.stringify(results, null, 2) + '\n');
      process.stdout.write(`${c.id} ${run.pass ? 'PASS' : 'FAIL'} ${run.ms}ms ${run.error}\n`);
      if (!run.state.finished && c !== selected.at(-1)) {
        sess.vm.quit();
        sess = await session(archive);
      }
    }
  } finally {
    sess.vm.quit();
  }
  return results.runs.every(x => x.pass) ? 0 : 1;
}

if (require.main === module) {
  console.log = console.warn = () => {};
  main().then(code => process.exit(code), err => { console.error(err); process.exit(2); });
}
module.exports = { readCases };
