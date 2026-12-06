'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const report = console.log.bind(console);
// The headless VM prints many missing-renderer asset warnings.
console.log = console.warn = () => {};
const { session, oracle } = require('./run.cjs');
const archive = process.argv[2] || path.resolve(__dirname, '../../MiniPy_v5.4_traceback.sb3');
const zero = 'ZeroDivisionError: division by zero';
const make = (name, code, frames, error = zero, stdout = []) => ({
  name, code, frames, error, expectedLines: stdout, line: frames.at(-1)?.[0],
});
const cases = [
  make('nested calls', 'def inner():\n    return 1/0\ndef outer():\n    return inner()\nouter()', [[5, '<module>'], [4, 'outer'], [2, 'inner']]),
  make('physical line through inline suite', '# comment\n\ndef f(): return 1/0\nf()', [[4, '<module>'], [3, 'f']]),
  make('lambda', 'f = lambda x: 1/x\nf(0)', [[2, '<module>'], [1, '<lambda>']]),
  make('class method', 'class C:\n    def f(self):\n        return 1/0\nC().f()', [[4, '<module>'], [3, 'C.f']]),
  make('recursive calls', 'def f(n):\n    if n == 0: return 1/0\n    return f(n-1)\nf(2)', [[4, '<module>'], [3, 'f'], [3, 'f'], [2, 'f']]),
  make('generator resume', 'def f():\n    yield 1\n    raise ValueError("bad")\ng=f()\nnext(g)\nnext(g)', [[6, '<module>'], [3, 'f']], 'ValueError: bad'),
  make('uncaught explicit raise', 'def f():\n    raise ValueError("bad")\nf()', [[3, '<module>'], [2, 'f']], 'ValueError: bad'),
  make('bare reraise keeps original failing line', 'def f():\n    try:\n        1/0\n    except ZeroDivisionError:\n        raise\nf()', [[6, '<module>'], [3, 'f']]),
  make('syntax error fallback', 'if True\n    print(1)', [[1, '<module>']], 'SyntaxError: expected colon'),
  make('binding failure is at caller', 'def f(x):\n    return x\nf()', [[3, '<module>']], 'TypeError: missing argument x'),
  make('partial stdout before traceback', 'print("partial", end="")\n1/0', [[2, '<module>']], zero, ['partial']),
  make('source escape is verbatim', 'def f():\n    return 1/0 if "a\\nb" else 0\nf()', [[3, '<module>'], [2, 'f']]),
  make('caught error does not leak into later trace', 'def old():\n    raise ValueError("old")\ntry:\n    old()\nexcept ValueError:\n    print("caught")\ndef new():\n    return 1/0\nnew()', [[9, '<module>'], [8, 'new']], zero, ['caught']),
  make('clean run after errors', 'try:\n    1/0\nexcept ZeroDivisionError:\n    print("ok")', [], '', ['ok']),
  { ...make('exception group tree', 'def f():\n    raise ExceptionGroup("mixed", [ValueError("x"), TypeError("y")])\nf()', [[3, '<module>'], [2, 'f']], 'ExceptionGroup: mixed (2 sub-exceptions)'),
    children: ['+- 1', '   ValueError: x', '+- 2', '   TypeError: y'] },
];
async function main() {
  const s = await session(archive);
  try {
    const stage = Object.fromEntries(Object.values(s.vm.runtime.getTargetForStage().variables).map(v => [v.name, v]));
    const local = Object.fromEntries(Object.values(s.vm.runtime.targets.find(t => t.getName() === 'Interpreter').variables).map(v => [v.name, v]));
    for (const c of cases) {
      const r = s.run(c, oracle(c));
      const expected = [...c.expectedLines];
      if (c.error) {
        expected.push('Traceback (most recent call last):');
        for (const [line, name] of c.frames) {
          expected.push(`  File "<minipy>", line ${line}, in ${name}`, '    ' + c.code.split('\n')[line - 1].trimStart());
        }
        expected.push(c.error);
        expected.push(...(c.children || []));
      }
      assert.deepEqual(stage.Output.value.map(String), expected, c.name + ': complete diagnostic');
      assert(r.pass, c.name + ': interpreter result ' + JSON.stringify(r));
      assert.equal(local['Source input'].value.length, 0, c.name + ': source snapshot released');
      report(`PASS ${c.name} (${r.ms}ms)`);
    }
    report(`PASS ${cases.length}/${cases.length} traceback cases`);
  } finally {
    s.vm.quit();
  }
}
main().catch(e => { console.error(e.stack); process.exitCode = 1; });
