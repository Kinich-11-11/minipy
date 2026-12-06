'use strict';
const assert = require('node:assert/strict');
const { Graph, unique, sweep } = require('../graph.cjs');

// The exception engine already builds __traceback__ while each Python frame
// unwinds. Render that chain, not the final (restored) program counter.
module.exports = {
  id: 'traceback-console',
  after: [],
  writes: ['diagnostics.console', 'diagnostics.source-snapshot'],
  apply(project) {
    const g = new Graph(project, 'traceback-console'), b = g.b;
    const isCall = (id, name) => b[id].mutation?.proccode === name;
    const isSet = (id, name) => b[id].opcode === 'data_setvariableto' && b[id].fields.VARIABLE[0] === name;
    const sub = (id, slot = 'SUBSTACK') => g.chain(b[id].inputs[slot][1]);
    const join = (...parts) => parts.reduce((left, right) => g.block('operator_join', {
      STRING1: g.rep(left), STRING2: g.rep(right),
    }));
    const field = (n) => g.v(n);
    const arg = (n) => g.arg(n);
    const log = (v) => g.call('log %s', v);
    // Use log's normal pagination/clamp path, then replace the single blank
    // row verbatim. The normal log decoder treats embedded newline escapes as
    // output formatting; a source-code listing must not interpret them.
    const rawLog = (v) => [log(g.text('')), g.block('data_replaceitemoflist', {
      INDEX: g.text('last'), ITEM: g.rep(v),
    }, g.gen.LISTF('Output'))];
    const isPositive = (x) => g.op('gt', x, g.num(0));
    const not = (x) => g.block('operator_not', { OPERAND: [2, x] });
    const or = (a, b) => g.block('operator_or', { OPERAND1: [2, a], OPERAND2: [2, b] });
    const and = (a, b) => g.block('operator_and', { OPERAND1: [2, a], OPERAND2: [2, b] });
    const header = 'Traceback (most recent call last):';
    const frame = 'console traceback frame %s %s %s';
    const source = 'traceback source text';
    const displayName = 'traceback frame name';
    const index = 'traceback source index';
    const trimmed = 'traceback source trimmed';
    const depth = 'traceback display depth';
    for (const n of [source, displayName, index, trimmed, depth]) g.gen.addVar('Interpreter', n, '');
    const sourceLine = () => field('source error line');
    const frameDef = g.define(frame, ['row', 'name', 'indent']);
    // SrcMap267 maps the interpreter's logical rows (including semicolon and
    // inline-suite expansion) back to physical lines of the immutable RUN input.
    const mapped = () => g.item('SrcMap267', arg('row'));
    const letter = () => g.block('operator_letter_of', { LETTER: g.rep(field(index)), STRING: g.rep(field(source)) });
    const length = () => g.block('operator_length', { STRING: g.rep(field(source)) });
    const isSpace = () => g.block('operator_or', {
      OPERAND1: [2, g.op('equals', letter(), g.text(' '))],
      OPERAND2: [2, g.op('equals', letter(), g.text('\t'))],
    });
    const repeatUntil = (condition, body) => {
      const id = g.block('control_repeat_until', { CONDITION: [2, condition] });
      g.sub(id, body); return id;
    };
    g.body(frameDef, [
      g.branch(isPositive(mapped()), [g.set('source error line', mapped())], [g.set('source error line', g.text('internal'))]),
      g.set(displayName, arg('name')),
      g.branch(g.contains(arg('name'), g.text('#lambda')), [g.set(displayName, g.text('<lambda>'))]),
      log(join(arg('indent'), g.text('  File "<minipy>", line '), sourceLine(), g.text(', in '), field(displayName))),
      g.branch(isPositive(mapped()), [
        g.set(source, g.item('Source input', sourceLine())),
        g.set(index, g.num(1)), g.set(trimmed, g.text('')),
        repeatUntil(or(g.op('gt', field(index), length()), not(isSpace())), [g.change(index, 1)]),
        repeatUntil(g.op('gt', field(index), length()), [
          g.set(trimmed, join(field(trimmed), letter())), g.change(index, 1),
        ]),
        ...rawLog(join(arg('indent'), g.text('    '), field(trimmed))),
      ]),
    ]);

    // Reuse the existing traceback walk for ordinary errors and for the
    // existing ExceptionGroup tree, preserving object semantics and tb_next.
    const printer = g.proc('tb765print %s %s'), cmds = g.entries(printer);
    const loop = cmds.at(-1), body = sub(loop);
    assert.equal(b[loop].opcode, 'control_repeat_until');
    const oldLog = unique(body.filter(k => isCall(k, 'log %s')), 'traceback frame output');
    g.sub(loop, body.flatMap(k => k === oldLog ? [g.call(frame, field('tb765i'), field('tb765name'), arg('indent'))] : [k]).concat(g.change(depth, 1)));
    const originalCondition = b[loop].inputs.CONDITION[1];
    g.plug(loop, 'CONDITION', [2, g.block('operator_or', {
      OPERAND1: [2, originalCondition], OPERAND2: [2, g.op('gt', field(depth), g.num(600))],
    })]);
    g.body(printer, [...cmds.slice(0, -1), g.set(depth, g.num(0)), loop,
      g.branch(isPositive(field('tb765cur')), [log(g.text('  ... (traceback limit reached)'))]),
    ]);

    // Lambda evaluation bypasses the statement loop and its trycatch hook.
    // Record its own frame immediately after evaluating the expression, but
    // don't add a callee frame when argument binding already failed.
    const lambdaEval = 'traceback lambda eval %s %s %s';
    const lambdaDef = g.define(lambdaEval, ['lo', 'hi', 'context']);
    const evalBody = () => g.call('evalCtx828 %s %s %s', arg('lo'), arg('hi'), arg('context'));
    const errorEmpty = () => g.op('equals', field('error'), g.text(''));
    g.body(lambdaDef, [g.branch(errorEmpty(), [evalBody(),
      g.branch(and(not(errorEmpty()), isPositive(g.len('ErrV'))), [
        g.call('tb765record %s %s %s', g.item('ErrV', g.num(1)), field('pc'), g.item('FrGen', g.len('FrGen'))),
      ]),
    ], [evalBody()])]);
    const calluser = g.proc('calluser %s %s %s');
    const lambdaBranch = unique(g.entries(calluser).filter(k => b[k].opcode === 'control_if_else' &&
      sub(k).some(x => isCall(x, 'evalCtx828 %s %s %s'))), 'lambda evaluation branch');
    const lambdaBody = sub(lambdaBranch);
    const oldEval = unique(lambdaBody.filter(k => isCall(k, 'evalCtx828 %s %s %s')), 'lambda evaluation');
    const inputs = JSON.parse(b[oldEval].mutation.argumentids).map(id => b[oldEval].inputs[id]);
    g.sub(lambdaBranch, lambdaBody.map(k => k === oldEval ? g.call(lambdaEval, ...inputs) : k));

    // Source input is already snapshotted before joinlines. Keep it until the
    // diagnostic is printed, then release it even after a successful RUN.
    const lineJoin = g.proc('joinlines'), jc = g.entries(lineJoin);
    const clearInput = jc.at(-1);
    assert.equal(b[clearInput].opcode, 'data_deletealloflist');
    assert.equal(b[clearInput].fields.LIST[0], 'Source input');
    g.body(lineJoin, jc.slice(0, -1));

    const run = g.hat('RUN'), rc = g.entries(run);
    const errorBranch = unique(rc.filter(k => b[k].opcode === 'control_if_else' &&
      sub(k).some(x => isSet(x, 'status') && b[x].inputs.VALUE[1]?.[1] === 'Error / see console')), 'RUN error branch');
    const oldError = sub(errorBranch);
    const group = unique(oldError.filter(k => b[k].opcode === 'control_if' &&
      sub(k).some(x => isCall(x, 'tb765tree %s %s'))), 'exception-group renderer');
    const groupCondition = b[group].inputs.CONDITION[1];
    const groupCode = sub(group);
    const errorObject = () => g.item('ErrV', g.num(1));
    const showFrame = () => g.call(frame, field('pc'), g.text('<module>'), g.text(''));
    const traceFound = () => g.block('operator_and', {
      OPERAND1: [2, isPositive(field('ev'))],
      OPERAND2: [2, g.op('equals', g.item('IAttrType', field('ev')), g.text('O'))],
    });
    const normalTrace = [
      g.call('attrfind %s %s', errorObject(), g.text('__traceback__')),
      g.branch(traceFound(), [g.call('tb765print %s %s', errorObject(), g.text(''))], [showFrame()]),
    ];
    g.sub(errorBranch, [oldError[0], log(g.text(header)),
      g.branch(isPositive(g.len('ErrV')), [
        // The group tree includes its own summary and every child error.
        g.branch(groupCondition, groupCode, [...normalTrace, log(field('error'))]),
      ], [showFrame(), log(field('error'))]),
    ]);
    // Finish any partial stdout line before emitting the traceback; keep
    // the exception message as the last console row, like CPython.
    const branchIndex = rc.indexOf(errorBranch), pending = rc[branchIndex + 1];
    assert(b[pending].opcode === 'control_if' && sub(pending).some(x => isSet(x, 'pmbuf')));
    const pendingBody = sub(pending), pendingLog = unique(pendingBody.filter(k => isCall(k, 'log %s')), 'partial output flush');
    g.sub(pending, pendingBody.map(k => k === pendingLog ?
      g.branch(errorEmpty(), [pendingLog], [log(field('pmbuf'))]) : k));
    g.body(run, [...rc.slice(0, branchIndex), pending, errorBranch, clearInput, ...rc.slice(branchIndex + 2)]);
    // HALT stops the RUN script before its final cleanup can execute.
    const halt = g.hat('HALT'), hc = g.entries(halt);
    assert.equal(b[hc[0]].opcode, 'control_stop');
    g.body(halt, [hc[0], g.clear('Source input'), ...hc.slice(1)]);
    return { removedBlocks: sweep(g.t), usesNativeTraceback: true };
  },
};
