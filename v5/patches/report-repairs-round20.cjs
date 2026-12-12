'use strict';

const assert = require('node:assert/strict');
const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round20',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round20');
    const { b } = g;
    const s = value => g.text(value);
    const n = value => g.num(value);
    const v = name => g.v(name);
    const a = name => g.arg(name);
    const row = (list, index) => g.item(list, index);
    const call = (name, ...args) => g.call(name, ...args);
    const eq = (left, right) => g.op('equals', left, right);
    const gt = (left, right) => g.op('gt', left, right);
    const sub = (left, right) => g.op('subtract', left, right);
    const and = (left, right) => g.block('operator_and', { OPERAND1: [2, left], OPERAND2: [2, right] });
    const or = (left, right) => g.block('operator_or', { OPERAND1: [2, left], OPERAND2: [2, right] });
    const not = test => g.block('operator_not', { OPERAND: [2, test] });
    const set = (name, value) => g.set(name, value);
    const branch = (test, yes, no) => g.branch(test, yes, no);
    const stop = () => g.block('control_stop', {}, { STOP_OPTION: ['this script', null] });
    const indexOf = (list, value) => g.block('data_itemnumoflist',
      { ITEM: g.rep(value) }, g.gen.LISTF(list));
    const replace = (id, blocks) => {
      const parent = b[id].parent;
      const chain = [...blocks, ...g.entries(id)];
      if (b[parent].next === id) g.body(parent, chain);
      else {
        const slot = Object.keys(b[parent].inputs).find(key => b[parent].inputs[key][1] === id);
        assert(slot, id);
        g.sub(parent, chain, slot);
      }
    };
    const before = (id, blocks) => replace(id, [...blocks, id]);
    const after = (id, blocks) => g.body(id, [...blocks, ...g.entries(id)]);
    const save = names => names.map(name => g.add('VStack', v(name)));
    const restore = names => [...names].reverse().flatMap(name => [
      set(name, row('VStack', s('last'))), g.del('VStack', s('last'))
    ]);

    // Serialized containers can contain backreferences to ancestors.
    // Check each container before descending, including in variable previews.
    for (const [format, placeholder] of [
      ['listfmt', '[...]'], ['dictfmt', '{...}'], ['tupfmt', '(...)']
    ]) {
      const name = `${format} %s`;
      const active = `Active ${format} values`;
      g.gen.addList('Interpreter', active, []);
      after(g.hat('RUN'), [g.clear(active)]);
      const proc = g.proc(name);
      g.body(proc, [
        branch(gt(indexOf(active, a('s')), n(0)), [
          set('ev', s(placeholder)), set('evtype', s('S')), set('evK', s('')), stop()
        ]),
        g.add(active, a('s')),
        ...g.entries(proc),
        g.del(active, s('last'))
      ]);
    }

    // Some tokenization calls run while an evaluated argument or function
    // result is still live. Emitting a bytes token cannot replace it.
    const emitBytes = 'emit bytes token %s';
    const resultRegisters = ['ev', 'evtype', 'evK'];
    g.body(g.define(emitBytes, ['text']), [
      ...save(resultRegisters),
      call('convert literal text to bytes %s', a('text')),
      g.add('Tok', v('ev')),
      g.add('Kind', s('¤')),
      ...restore(resultRegisters)
    ]);
    g.sub('bcontro_h9cxapp7', [call(emitBytes, v('et'))]);
    g.sub('bcontro_h224oz7t', [call(emitBytes, v('et'))]);

    // A container literal can be evaluated while one or more callees are
    // collecting arguments. Resolve its variable references in the caller
    // that owns the expression, using the same scope as atom lookup.
    const packRef = g.proc('packRef827 %s %s %s %s');
    const referenceLookup = 'bproced_1sdhc0qws';
    const preparePack = g.entries(packRef).slice(0, g.entries(packRef).indexOf(referenceLookup));
    g.body(packRef, [
      ...preparePack, call('cellDepth763'),
      call('refGet826 %s %s %s', v('packName827'), a('data'), v('cd763'))
    ]);
    for (const id of [
      'bproced_hgpk5kqs', 'bproced_1yvvxmep', 'bproced_1pbm21rtu',
      'bproced_jdw6s6rp', 'bproced_k292jjhc',
      'bproced_73xfcnns', 'bproced_79gunsmm', 'bproced_7fyuwht3',
      'bproced_8sc7oipt', 'bproced_9bz28vsc', 'bproced_y1amgvw9'
    ]) {
      const args = JSON.parse(b[id].mutation.argumentids);
      before(id, [call('cellDepth763')]);
      g.plug(id, args.at(-1), g.rep(v('cd763')));
    }

    const add = (left, right) => g.op('add', left, right);
    const bindAtDepth = 'bind reference in scope %s %s %s';
    const bindReference = g.proc('bindRef827 %s %s');
    const [findBinding, ...writeBinding] = g.entries(bindReference);
    const depthBinding = g.define(bindAtDepth, ['name', 'id', 'depth']);
    g.body(depthBinding, [call('refFind826 %s %s', a('name'), a('depth')), ...writeBinding]);
    g.body(bindReference, [call(bindAtDepth, a('name'), a('id'), g.len('FrGen'))]);
    assert.equal(findBinding, 'bproced_1rf3ivq6k');
    const bindComprehension = 'bind comprehension reference %s %s';
    g.body(g.define(bindComprehension, ['name', 'id']), [
      call('cellDepth763'), call(bindAtDepth, a('name'), a('id'), v('cd763'))
    ]);
    for (const id of ['bproced_vshk0x45', 'bproced_vx4accnc', 'bproced_9kgn4vtn', 'bproced_ds9ypxxp']) {
      const args = JSON.parse(b[id].mutation.argumentids).map(key => b[id].inputs[key]);
      replace(id, [call(bindComprehension, ...args)]);
    }
    for (const id of ['bdataad_c79augux', 'bdataad_cfg61ubk']) {
      before(id, [call('cellDepth763')]);
      g.plug(id, 'ITEM', g.rep(add(n(0), row('FrGen', v('cd763')))));
    }

    // Most reference keys have a unique case-insensitive match. Keep the
    // legacy exact-name search for names that differ only in case.
    before('bdatase_2prul8gd', [
      set('rScan826', indexOf('RefKeys826', v('rKey826'))),
      branch(eq(v('rScan826'), n(0)), [stop()]),
      call('nameEq776 %s %s', row('RefKeys826', v('rScan826')), v('rKey826')),
      branch(eq(v('cs776ok'), n(1)), [
        set('rRow826', v('rScan826')), set('rId826', row('RefIds826', v('rScan826'))), stop()
      ])
    ]);

    // An ordinary method decorator receives a function with an explicit
    // instance parameter. Leave the descriptor decorators on their own path.
    const decorator = 'Apply registered method decorator';
    g.gen.addVar('Interpreter', decorator, 0);
    const tok = index => row('Tok', n(index));
    const isAt = value => eq(tok(1), s(value));
    const descriptor = [
      eq(tok(2), s('classmethod')), eq(tok(2), s('staticmethod')), eq(tok(2), s('property')),
      and(eq(tok(3), s('.')), eq(tok(4), s('setter')))
    ].reduce(or);
    const sameIndent = eq(row('Indents', sub(v('pc'), n(1))), row('Indents', v('pc')));
    const ordinaryDecorator = and(isAt('@'), and(sameIndent, not(descriptor)));
    before('bproced_1b7vnkwh7', [
      set(decorator, n(0)), branch(ordinaryDecorator, [set(decorator, n(1))])
    ]);
    const implicitReceiver = 'bcontro_4xm35cd12';
    g.plug(implicitReceiver, 'CONDITION', [2, and(
      not(eq(v('dec827'), s('ordinary'))), b[implicitReceiver].inputs.CONDITION[1]
    )]);
    before('bproced_1bs9u77fv', [
      branch(eq(v(decorator), n(1)), [set('dec827', s('ordinary'))])
    ]);

    const applyDecorator = 'decorate registered method %s %s %s %s';
    const applyToFunction = 'decorate method function value %s %s %s';
    const methodArgument = '@decorated method input';
    g.body(g.define(applyToFunction, ['value', 'type', 'method']), [
      call('assign %s %s %s', s(methodArgument), a('method'), s('F')),
      g.clear('Tok'), g.clear('Kind'),
      g.add('Tok', s(methodArgument)), g.add('Kind', s('I')), set('count', n(1)),
      call('invoke callable value %s %s %s %s', a('value'), a('type'), n(1), n(1)),
      ...save(resultRegisters), call('egDrop764 %s', s(methodArgument)), ...restore(resultRegisters)
    ]);
    const state = ['pc', 'ck', 'count', 'ccls', 'cclsK', 'cax', 'curcls', 'dec827', 'pending', 'dest'];
    g.body(g.define(applyDecorator, ['owner', 'name', 'method', 'line']), [
      ...save(state),
      call('egSave764'),
      set('pc', a('line')), set('curcls', s('')),
      call('tokenize program row %s', a('line')), set('count', g.len('Tok')),
      call('evalCtx828 %s %s %s', n(2), v('count'), n(0)),
      branch(eq(v('error'), s('')), [
        call(applyToFunction, v('ev'), v('evtype'), a('method')),
        branch(eq(v('error'), s('')), [
          branch(eq(v('evtype'), s('F')), [
            call('install dynamic method %s %s %s', a('owner'), a('name'), v('ev'))
          ], [call('fail %s', s('TypeError: method decorator must return a function'))])
        ])
      ]),
      call('egRestore764'),
      ...restore(state)
    ]);
    after('bproced_1bs9u77fv', [
      branch(and(eq(v('dec827'), s('ordinary')), eq(v('error'), s(''))), [
        call(applyDecorator, v('ccls'), tok(2), g.len('FnName'), sub(v('pc'), n(1)))
      ])
    ]);

    return { removed: sweep(g.t) };
  }
};
