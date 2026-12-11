'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round16',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round16');
    const b = g.b;
    const v = name => g.v(name), a = name => g.arg(name);
    const s = value => g.text(value), n = value => g.num(value);
    const set = (name, value) => g.set(name, value);
    const call = (name, ...args) => g.call(name, ...args);
    const row = (name, i) => g.item(name, i), last = name => row(name, s('last'));
    const tok = i => row('Tok', i), kind = i => row('Kind', i);
    const eq = (x, y) => g.op('equals', x, y), gt = (x, y) => g.op('gt', x, y);
    const add = (x, y) => g.op('add', x, y), sub = (x, y) => g.op('subtract', x, y);
    const and = (x, y) => g.block('operator_and', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const or = (x, y) => g.block('operator_or', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const not = x => g.block('operator_not', { OPERAND: [2, x] });
    const all = (...xs) => xs.reduce(and), any = (...xs) => xs.reduce(or);
    const oneOf = (x, ...values) => any(...values.map(value => eq(x(), s(value))));
    const join = (x, y) => g.block('operator_join', { STRING1: g.rep(x), STRING2: g.rep(y) });
    const letter = (i, x) => g.block('operator_letter_of', { LETTER: g.rep(i), STRING: g.rep(x) });
    const branch = (test, yes, no) => g.branch(test, yes, no);
    const stop = () => g.block('control_stop', {}, { STOP_OPTION: ['this script', null] });
    const until = (test, body) => {
      const id = g.block('control_repeat_until', { CONDITION: [2, test] });
      g.sub(id, body);
      return id;
    };
    const register = name => { g.gen.addVar('Interpreter', name, 0); return name; };
    const after = (id, blocks) => g.body(id, [...blocks, ...g.entries(id)]);
    const replace = (id, blocks) => {
      const parent = b[id].parent;
      const chain = [...blocks, ...g.entries(id)];
      if (b[parent].next === id) g.body(parent, chain);
      else g.sub(parent, chain, Object.keys(b[parent].inputs).find(key => b[parent].inputs[key][1] === id));
    };
    const before = (id, blocks) => replace(id, [...blocks, id]);
    const guard = (id, test) => g.plug(id, 'CONDITION', [2, and(test, b[id].inputs.CONDITION[1])]);
    const result = (value, type) => [set('ev', value), set('evtype', s(type)), set('evK', s(''))];
    const emptyError = () => eq(v('error'), s(''));

    // A two-argument round preserves the input sign when a float rounds to zero.
    after('bproced_ltf76xa73', [
      branch(and(eq(v('ev'), n(0)), eq(letter(n(1), a('a1v')), s('-'))), [set('ev', s('-0.0'))])
    ]);

    // Handle generator-only arguments with top-level tuple targets and
    // multiple for clauses. Keep other call arguments on their normal path.
    const genScan = g.proc('generator argument scan %s %s');
    const scanIndex = 'generator argument index', depth = 'generator argument depth';
    const state = 'generator argument detected', comma = 'generator argument comma';
    const target = register('Scanning generator unpacking target');
    g.body(genScan, [
      set(scanIndex, a('lo')), set(depth, n(0)), set(state, n(0)), set(comma, n(0)), set(target, n(0)),
      until(or(gt(v(scanIndex), a('hi')), eq(v(comma), n(1))), [
        branch(eq(kind(v(scanIndex)), s('O')), [
          branch(oneOf(() => tok(v(scanIndex)), '(', '[', '{'), [g.change(depth, 1)]),
          branch(oneOf(() => tok(v(scanIndex)), ')', ']', '}'), [g.change(depth, -1)]),
          branch(and(eq(v(depth), n(0)), eq(tok(v(scanIndex)), s(','))), [
            branch(eq(v(target), n(1)), [set(state, n(2))], [set(comma, n(1))])
          ])
        ]),
        branch(and(eq(v(depth), n(0)), eq(kind(v(scanIndex)), s('I'))), [
          branch(eq(tok(v(scanIndex)), s('for')), [
            branch(eq(v(state), n(0)), [set(state, n(1))], [set(state, n(2))]),
            set(target, n(1))
          ]),
          branch(eq(tok(v(scanIndex)), s('in')), [
            set(target, n(0))
          ])
        ]),
        g.change(scanIndex, 1)
      ]),
      branch(eq(v(comma), n(1)), [set(state, n(0))])
    ]);
    // Existing method consumers expect state 2 only for a complex generator.
    for (const id of ['bcontro_atve408s0', 'bcontro_au51sy99s']) guard(id, eq(kind(v('cci')), s('O')));
    for (const id of ['bcontro_mbjd74lu0', 'bcontro_mbticlt6z']) guard(id, eq(kind(v('cin')), s('O')));
    const eager = 'eager generator argument %s %s %s';
    g.body(g.proc(eager), [
      call('complist %s %s', a('lo'), a('hi')),
      branch(not(emptyError()), [stop()]),
      call('lesc %s', v('ev')),
      call('invoke intrinsic arguments %s %s', a('fn'), join(join(v('lsep'), s('L')), v('ev')))
    ]);
    // Materialize iterator inputs for sum through the same conversion used
    // by other iterable consumers.
    before('bwr_oxkbjx2h0', [
      branch(oneOf(() => v('evtype'), 'Y', 'K', 'V', 'I', 'D', '~'), [
        call('egSave764'), call('material830'), call('egRestore764'),
        branch(not(emptyError()), [stop()])
      ])
    ]);
    replace('bwr_oz3kgv13g', [branch(eq(v('sj'), n(0)), [set('evtype', s('N'))])]);

    const booleanGenerator = 'evaluate boolean generator argument %s %s %s';
    const generatorScope = 'Boolean generator scope', generatorMode = 'Boolean generator builtin';
    const generatorAnswer = 'Boolean generator answer', generatorDone = 'Boolean generator short circuit';
    for (const name of [generatorScope, generatorMode, generatorAnswer, generatorDone]) {
      g.gen.addList('Interpreter', name, []);
      after('IVYA[Yk.LVZTKW|OE`[p', [g.clear(name)]);
    }
    const storeLast = (name, value) => g.block('data_replaceitemoflist', {
      INDEX: g.rep(s('last')), ITEM: g.rep(value)
    }, g.gen.LISTF(name));
    const ownGenerator = () => all(gt(g.len(generatorScope), n(0)), eq(last(generatorScope), last('CompFrame827')));
    const done = () => and(ownGenerator(), eq(last(generatorDone), n(1)));
    g.body(g.define(booleanGenerator, ['fn', 'lo', 'hi']), [
      g.add(generatorScope, add(v('compSerial827'), n(1))), g.add(generatorMode, a('fn')),
      branch(eq(a('fn'), s('all')), [g.add(generatorAnswer, n(1))], [g.add(generatorAnswer, n(0))]),
      g.add(generatorDone, n(0)),
      call('complist %s %s', a('lo'), a('hi')),
      ...result(last(generatorAnswer), 'B'),
      ...[generatorScope, generatorMode, generatorAnswer, generatorDone].map(name => g.del(name, s('last')))
    ]);
    const generatorCall = 'consume generator arguments %s %s %s';
    g.body(g.define(generatorCall, ['fn', 'lo', 'hi']), [
      branch(oneOf(() => a('fn'), 'any', 'all'), [
        call(booleanGenerator, a('fn'), a('lo'), a('hi'))
      ], [
        call(eager, a('fn'), a('lo'), a('hi'))
      ])
    ]);
    g.plug('bcontro_hp90iw2p', 'CONDITION', [2, all(
      oneOf(() => tok(a('lo')), 'sum', 'list', 'tuple', 'min', 'max', 'set', 'any', 'all'),
      eq(kind(a('lo')), s('I')), eq(kind(add(a('lo'), n(1))), s('O')), eq(tok(add(a('lo'), n(1))), s('(')),
      eq(kind(a('hi')), s('O')), eq(tok(a('hi')), s(')'))
    )]);
    g.plug('bcontro_hmrcccov', 'CONDITION', [2, gt(v(state), n(0))]);
    replace('bproced_hkrhlgfy', [call(generatorCall, tok(a('lo')), add(a('lo'), n(2)), sub(a('hi'), n(1)))]);
    before('bcontro_efao38tq', [
      branch(not(emptyError()), [stop()]),
      branch(ownGenerator(), [
        call('truth %s %s', v('ev'), v('evtype')),
        branch(or(and(eq(last(generatorMode), s('all')), eq(v('truthv'), n(0))),
          and(eq(last(generatorMode), s('any')), eq(v('truthv'), n(1)))), [
          storeLast(generatorAnswer, v('truthv')), storeLast(generatorDone, n(1))
        ]),
        stop()
      ])
    ]);
    for (const id of ['bcontro_awkgs8hzi', 'bcontro_axpma5z3n', 'bcontro_21v3f3vdj']) {
      g.plug(id, 'CONDITION', [2, any(done(), not(emptyError()), b[id].inputs.CONDITION[1])]);
    }
    // The optimized range clause has to use the actual 'in' position.
    g.plug('bcontro_ay8dpxhpt', 'CONDITION', [2, all(eq(v('csingle'), n(1)),
      eq(kind(add(v('cin'), n(1))), s('I')), eq(tok(add(v('cin'), n(1))), s('range')),
      eq(tok(add(v('cin'), n(2))), s('(')), eq(tok(v('cend')), s(')'))
    )]);


    // Do not let a comprehension's shadowed name update an older parameter
    // alias, closure cell, or container binding in the surrounding scope.
    const binding = register('Comprehension local binding');
    const oldBinding = () => not(eq(v(binding), n(1)));
    for (const id of ['bcontro_6cudwi9q', 'bcontro_4vwjc2hwa', 'bcontro_qed2vwmxq', 'bcontro_qr2cj9r2h', 'bcontro_u1q9rmy9a']) {
      guard(id, oldBinding());
    }
    replace('bproced_y1u6id16', [
      branch(oldBinding(), [call('cellWrite763 %s %s %s', a('vn'), a('vv'), a('vt'))])
    ]);
    replace('bproced_15f4g1q459', [
      branch(oldBinding(), [call('exrefsync %s %s %s', a('vn'), a('vv'), a('vt'))])
    ]);
    const scopedAssign = 'assign comprehension shadow %s %s %s';
    g.body(g.define(scopedAssign, ['name', 'value', 'type']), [
      set(binding, n(1)), call('assign %s %s %s', a('name'), a('value'), a('type')), set(binding, n(0))
    ]);
    for (const id of ['bproced_mdnwbsxlp', 'bproced_mdfnohdlk', 'bproced_md71iyi2p', 'bproced_21gnraqb5']) {
      const name = () => tok(add(v('cqq'), n(1)));
      // The former temporary value must be recorded before the first write.
      before(b[b[id].parent].inputs.SUBSTACK[1], [call('remember comprehension name %s', name())]);
      replace(id, [call(scopedAssign, name(), v('cvv'), v('cvt'))]);
    }
    replace('bproced_9pk0dyzz', [call(scopedAssign, a('name'), a('val'), a('type'))]);
    const restoreNames = g.proc('restore comprehension names %s');
    const restoreAssign = g.within(restoreNames, block => block.mutation?.proccode === 'assign %s %s %s')[0];
    replace(restoreAssign, [call(scopedAssign, last('Tuple scope name'), last('Tuple scope value'), last('Tuple scope type'))]);
    for (const id of ['bcontro_b1t5iy6cl', 'bcontro_b3xc16a13']) replace(id, []);
    for (const id of ['bcontro_shcon7ms7', 'bcontro_sj6ix4fit', 'bcontro_sfioftdaw', 'bcontro_sdoopdi41']) {
      guard(id, eq(kind(a('hi')), s('O')));
    }
    for (const id of ['bcontro_mly5qrv2v', 'bcontro_mm2huw5fo']) guard(id, eq(kind(v('fi2')), s('O')));
    before('bcontro_76xq976f4', [
      branch(oneOf(() => v('evtype'), 'E', '~'), [set('evtype', s('L'))])
    ]);

    return { removed: sweep(g.t) };
  }
};
