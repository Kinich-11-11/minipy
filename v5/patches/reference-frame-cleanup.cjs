'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'reference-frame-cleanup',
  apply(project) {
    const g = new Graph(project, 'reference-frame-cleanup');
    const keys = 'RefKeys826';
    const ids = 'RefIds826';
    const captured = 'Captured reference frames';
    const scan = 'Expired reference key index';
    const prefix = 'Expired reference key prefix';
    const n = value => g.num(value);
    const s = value => g.text(value);
    const v = name => g.v(name);
    const a = name => g.arg(name);
    const item = (list, index) => g.item(list, index);
    const join = (left, right) => g.block('operator_join', {
      STRING1: g.rep(left), STRING2: g.rep(right)
    });
    const has = (list, value) => g.block('data_listcontainsitem', {
      ITEM: g.rep(value)
    }, g.gen.LISTF(list));
    const gt = (left, right) => g.op('gt', left, right);
    const eq = (left, right) => g.op('equals', left, right);
    const not = condition => g.block('operator_not', { OPERAND: [2, condition] });
    const and = (left, right) => g.block('operator_and', { OPERAND1: [2, left], OPERAND2: [2, right] });
    const insertAfter = (id, ...blocks) => g.body(id, [...blocks, ...g.entries(id)]);

    g.gen.addList('Interpreter', captured, []);
    g.gen.addVar('Interpreter', scan, 0);
    g.gen.addVar('Interpreter', prefix, '');
    insertAfter(g.hat('RUN'), g.clear(captured));

    // Closure cells can resolve through the original frame after its return.
    // Keep the name-to-reference rows for those frames and for generators.
    const owner = () => item('CellGen', v('cc763'));
    insertAfter('bdataad_t8em2u34', g.branch(
      and(gt(owner(), n(0)), not(has(captured, owner()))),
      [g.add(captured, owner())]
    ));

    const match = 'remove expired reference keys %s';
    const step = g.block('control_repeat_until', { CONDITION: [2, not(gt(v(scan), n(0)))] });
    const atStart = g.block('operator_letter_of', {
      LETTER: g.rep(n(1)), STRING: g.rep(item(keys, v(scan)))
    });
    // A generated frame key has a decimal owner followed by "|". Compare
    // the whole prefix so frame 1 never matches frame 11 or 21.
    g.sub(step, [
      g.branch(eq(atStart, g.block('operator_letter_of', {
        LETTER: g.rep(n(1)), STRING: g.rep(a('owner'))
      })), [
        g.call('substr %s %s %s', item(keys, v(scan)), n(1),
          g.block('operator_length', { STRING: g.rep(v(prefix)) })),
        g.branch(eq(v('ev'), v(prefix)), [
          g.del(keys, v(scan)), g.del(ids, v(scan))
        ])
      ]),
      g.change(scan, -1)
    ]);
    g.body(g.define(match, ['owner']), [
      g.set(prefix, join(a('owner'), s('|'))),
      ...['ev', 'evtype', 'evK'].map(name => g.add('VStack', v(name))),
      g.set(scan, g.len(keys)),
      step,
      ...['evK', 'evtype', 'ev'].flatMap(name => [
        g.set(name, item('VStack', s('last'))), g.del('VStack', s('last'))
      ])
    ]);
    const exit = 'bdatade_o44vxilff';
    const generation = () => item('FrGen', s('last'));
    const kind = () => item('FnKind', item('FnStack', s('last')));
    g.body(g.b[exit].parent, [
      g.branch(and(not(eq(kind(), s('G'))), not(has(captured, generation()))),
        [g.call(match, generation())]),
      exit,
      ...g.entries(exit)
    ]);

    // Rendering and alias writeback can perform further lookups. Record the
    // assigned name while the registers still describe its own scope.
    const lookup = '{_L*.(W:%|Vxu[8yc#s`';
    const markBinding = 'bcontro_qr2cj9r2h';
    g.body(g.b[markBinding].parent, g.entries(markBinding));
    insertAfter(lookup, markBinding);

    // The argument binder already has a validated object ID for these
    // parameters. Keep the argument-name map for frame writeback without
    // making a second pair of alias cells for the same object.
    const map = g.proc('pmap %s %s');
    const legacyAlias = 'bproced_40vyogsw';
    const mapping = g.entries(map).filter(id => id !== legacyAlias);
    const mapRef = 'map argument reference %s %s %s';
    g.body(g.define(mapRef, ['pn', 'an', 'ref']), [
      ...mapping,
      g.branch(gt(a('ref'), n(0)),
        [g.call('bindRef827 %s %s', a('pn'), a('ref'))],
        [g.call('paramAlias775 %s %s', a('pn'), a('an'))])
    ]);
    g.body(map, [g.call(mapRef, a('pn'), a('an'), n(0))]);
    for (const [id, binding, index] of [
      ['bproced_hj9tbd56q', 'bcontro_6f84qlxo', 'kwq'],
      ['bproced_hj5u2sqpz', 'bcontro_78flcu7x', 'kwp']
    ]) {
      const target = () => item('FnPar', v('fu'));
      const ref = item('Call argument references', g.op('add',
        item('Call argument reference bases', s('last')), v(index)));
      g.body(g.b[id].parent, [
        g.branch(g.b[binding].inputs.CONDITION[1],
          [g.call(mapRef, target(), v('w1arg'), ref)],
          [g.call('pmap %s %s', target(), v('w1arg'))]),
        ...g.entries(binding)
      ]);
    }

    // Saved containers and returned objects hold object IDs directly. Leave
    // their payload rows in place even when local names are gone.
    return { removed: sweep(g.t) };
  }
};
