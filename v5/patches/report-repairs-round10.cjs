'use strict';
const assert = require('node:assert/strict');
const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round10',
  apply(p) {
    const g = new Graph(p, 'report-repairs-round10'), b = g.b;
    const v = (x) => g.v(x), n = (x) => g.num(x), s = (x) => g.text(x),
      eq = (x, y) => g.op('equals', x, y), and = (x, y) => g.block('operator_and', { OPERAND1: [2, x], OPERAND2: [2, y] }),
      or = (x, y) => g.block('operator_or', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const tok = (i) => g.item('Tok', i);
    const replace = (id, seq) => {
      const parent = b[id].parent, tail = b[id].next;
      assert(parent, id);
      if (b[parent].next === id) g.body(parent, [...seq, ...g.chain(tail)]);
      else {
        const slot = Object.keys(b[parent].inputs).find((k) => b[parent].inputs[k][1] === id);
        assert(slot, id);
        g.sub(parent, [...seq, ...g.chain(tail)], slot);
      }
    };

    // Name reads evaluate in the caller's scope while a call's arguments are
    // being prepared. `cellRead763` already discounts the pending callee
    // frame through the UleC marker, but the exported-reference read in
    // `atom` still used the raw frame depth. That resolved a caller parameter
    // against the callee's (unbound) slot and fell back to a stale global
    // cell of the same name.
    const atom = g.proc('atom %s');
    const refs = g.within(atom, (x) => x.opcode === 'procedures_call' && x.mutation.proccode === 'refFind826 %s %s');
    assert.equal(refs.length, 1, 'atom reference lookup');
    replace(refs[0], [
      g.call('cellDepth763'),
      g.call('refFind826 %s %s', g.item('Names', v('found')), v('cd763')),
    ]);

    // Class construction recognises positional/keyword forms so that its
    // arguments are bound by the regular call binder. `**mapping` is the
    // same kind of top-level argument; leaving it out sent the whole range
    // through expression evaluation, which rejects a lone `**` operator.
    const scan = 'bcontro_rfwwtcq4u';
    assert.equal(b[scan].inputs.CONDITION[1] !== undefined, true, 'argument form scan');
    g.plug(scan, 'CONDITION', [2, or(
      and(eq(v('p6d2'), n(0)), eq(tok(v('p6k2')), s('**'))),
      b[scan].inputs.CONDITION[1],
    )]);

    return { removed: sweep(g.t) };
  },
};
