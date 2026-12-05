'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { readCases } = require('./round11-report.cjs');
const { session, oracle } = require('./run.cjs');

const files = {'photo2.jpg': 'two', 'note.txt': 'text', 'photo1.jpg': 'one'};
function reference(c) {
  if (c.id !== '011') return oracle(c);
  const cwd = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'minipy-path-'));
  try {
    for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), content);
    process.chdir(dir);
    return oracle(c);
  } finally {
    process.chdir(cwd);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function mount(vm) {
  const variables = vm.runtime.targets.flatMap(t => Object.values(t.variables));
  for (const [name, value] of [['Virtual file paths',Object.keys(files)],['Virtual file contents',Object.values(files)]]) {
    const rows = variables.filter(v => v.name === name);
    if (rows.length !== 1) throw Error('Missing or duplicate virtual file list ' + name);
    rows[0].value = value.slice();
  }
}

const timer = /^slow_sum 耗时 (\d+\.\d{6}) 秒$/u;
function normalized(output) {
  if (output.length !== 4 || !timer.test(output[2])) return null;
  const result = output.slice();
  result[2] = 'slow_sum 耗时 <seconds> 秒';
  return result;
}
async function main() {
  const [archive, report, output, ids] = process.argv.slice(2);
  if (!ids) throw Error('round12-report.cjs <archive.sb3> <report.md> <results.json> <ids,csv>');
  const cases = readCases(report);
  process.env.MINIPY_MAX_MS ||= '600000';
  let result;
  for (const id of ids.split(',')) {
    const c = cases.get(id);
    if (!c) throw Error('Unknown case ' + id);
    const expected = reference(c);
    const sess = await session(archive);
    try {
      if (id === '011') mount(sess.vm);
      const run = sess.run(c, expected);
      const comparison = id === '007' ? 'elapsed-time-field' : 'exact';
      if (id === '007') {
        const actual = normalized(run.out), wanted = normalized(expected.out);
        run.pass = run.state.finished && run.state.sourceIntact && Object.values(run.state.frames).every(n => n === 0) &&
          run.error === expected.error && actual !== null && wanted !== null && JSON.stringify(actual) === JSON.stringify(wanted);
      }
      const sourceSha256 = createHash('sha256').update(c.code).digest('hex');
      result ||= {sha256: sess.sha256, maxMs: Number(process.env.MINIPY_MAX_MS), runs: []};
      result.runs.push({id, name: c.name, sourceSha256, comparison, ...run, expected});
      fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
      process.stdout.write(`${id} ${run.pass ? 'PASS' : 'FAIL'} ${run.ms}ms ${run.error}\n`);
    } finally { sess.vm.quit(); }
  }
  return result.runs.every(r=>r.pass) ? 0 : 1;
}
console.log = console.warn = () => {};
main().then(code=>process.exit(code), error=>{console.error(error); process.exit(2);});
