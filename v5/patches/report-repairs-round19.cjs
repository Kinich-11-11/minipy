'use strict';

const assert = require('node:assert/strict');
const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round19',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round19');
    const b = g.b;
    const v = name => g.v(name);
    const a = name => g.arg(name);
    const s = text => g.text(text);
    const n = value => g.num(value);
    const row = (list, index) => g.item(list, index);
    const tok = index => row('Tok', index);
    const kind = index => row('Kind', index);
    const set = (name, value) => g.set(name, value);
    const call = (name, ...args) => g.call(name, ...args);
    const eq = (x, y) => g.op('equals', x, y);
    const gt = (x, y) => g.op('gt', x, y);
    const and = (x, y) => g.block('operator_and', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const or = (x, y) => g.block('operator_or', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const not = x => g.block('operator_not', { OPERAND: [2, x] });
    const branch = (test, yes, no) => g.branch(test, yes, no);
    const good = () => eq(v('error'), s(''));
    const mutable = type => or(eq(type(), s('L')), or(eq(type(), s('D')), eq(type(), s('E'))));
    const stop = () => g.block('control_stop', {}, { STOP_OPTION: ['this script', null] });
    const itemNumber = (list, item) => g.block('data_itemnumoflist',
      { ITEM: g.rep(item) }, g.gen.LISTF(list));
    const reg = name => {
      g.gen.addVar('Interpreter', name, 0);
      return name;
    };
    const after = (id, blocks) => g.body(id, [...blocks, ...g.entries(id)]);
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
    const guard = (id, test) => g.plug(id, 'CONDITION', [2, and(test, b[id].inputs.CONDITION[1])]);
    const join = (x, y) => g.block('operator_join', { STRING1: g.rep(x), STRING2: g.rep(y) });
    const sub = (x, y) => g.op('subtract', x, y);
    const result = (value, type) => [set('ev', value), set('evtype', s(type)), set('evK', s(''))];
    const length = value => g.block('operator_length', { STRING: g.rep(value) });
    const letter = (index, value) => g.block('operator_letter_of',
      { LETTER: g.rep(index), STRING: g.rep(value) });
    const lt = (x, y) => g.op('lt', x, y);
    const mul = (x, y) => g.op('multiply', x, y);
    const div = (x, y) => g.op('divide', x, y);
    const mod = (x, y) => g.op('mod', x, y);
    const floor = x => g.block('operator_mathop', { NUM: g.rep(x) }, { OPERATOR: ['floor', null] });
    const fail = text => call('fail %s', s(text));
    const packItem = () => branch(and(mutable(() => v('evtype')), gt(v('itemRef827'), n(0))), [
      set('ev', v('itemRef827')),
      branch(eq(v('evtype'), s('D')), [set('evtype', s('&'))], [set('evtype', s('!'))])
    ]);

    // Store the RHS reference in the attribute slot. Rebinding detaches
    // the prior slot while existing aliases retain their original object.
    const remember = 'link mutable attribute reference %s %s %s %s %s';
    const entry = reg('Mutable attribute row');
    const existing = reg('Mutable attribute reference row');
    g.body(g.define(remember, ['owner', 'name', 'data', 'type', 'ref']), [
      branch(not(and(mutable(() => a('type')), gt(a('ref'), n(0)))), [stop()]),
      branch(not(eq(row('RefData826', a('ref')), a('data'))), [stop()]),
      call('attrfind %s %s', a('owner'), a('name')),
      set(entry, v('ev')),
      branch(not(gt(v(entry), n(0))), [stop()]),
      set(existing, itemNumber('AttrSlot827', v(entry))),
      branch(gt(v(existing), n(0)), [
        g.del('AttrSlot827', v(existing)), g.del('AttrRef827', v(existing))
      ]),
      g.add('AttrSlot827', v(entry)), g.add('AttrRef827', a('ref'))
    ]);
    // Keep descriptor and property dispatch on the existing statement path.
    // Stack the reference across any Python callback the assignment invokes.
    before('bproced_4z96td5om', [set('valueRef827', n(0))]);
    const rhsRef = reg('Attribute assignment reference');
    after('bdatase_4zb691yx9', [
      set(rhsRef, v('valueRef827')),
      branch(and(mutable(() => v('evtype')), and(eq(v('count'), n(5)), eq(kind(n(5)), s('I')))), [
        call('refGet826 %s %s %s', tok(n(5)), v('ev'), g.len('FrGen')),
        set(rhsRef, v('rId826'))
      ]),
      g.add('VStack', v(rhsRef))
    ]);
    after('bcontro_1x4j2kqbb', [g.del('VStack', s('last'))]);
    before('bproced_1x3dwzfwh', [
      call(remember, v('iid'), tok(n(3)), v('cax'), v('cax2'), row('VStack', s('last')))
    ]);
    // The return from __enter__ is a binding, so capture the returned ID
    // before assigning a context manager's optional "as" target.
    const bindWith = 'bind context manager result %s %s %s %s';
    g.body(g.define(bindWith, ['name', 'data', 'type', 'ref']), [
      call('bind unpacked value %s %s %s %s', a('name'), a('data'), a('type'), a('ref'))
    ]);
    replace('bproced_17y09hmh7w', [call(bindWith, a('target'), v('ev'), v('evtype'), v('valueRef827'))]);
    after(g.proc('withbind753 %s %s %s %s'), [set('valueRef827', n(0))]);

    // Concatenation and union create a new object. The right operand's
    // reference must not follow the new value into the assignment binder.
    for (const id of ['bdatase_63bsrdycb', 'bdatase_jmjnj5bt0']) {
      after(id, [set('valueRef827', n(0))]);
    }
    guard('bcontro_1usnhoj06', eq(row('RefData826', v('valueRef827')), v('ev')));
    guard('bcontro_br7dzw7w', eq(row('RefData826', v('valueRef827')), v('ev')));
    after('bdatase_1v54ilh89', [set('valueRef827', v('rId826'))]);

    const exportRef = name => branch(and(not(eq(name(), s(''))),
      eq(itemNumber('ExportKeys827', name()), n(0))), [g.add('ExportKeys827', name())]);
    after('bproced_3dxahh5o', [exportRef(() => a('nm'))]);
    after('bproced_45r2c6u7', [exportRef(() => a('target'))]);

    // RHS identity is independent of its final token. This includes names
    // selected by a conditional expression and returned mutable objects.
    g.plug('bcontro_1usnhoj06', 'CONDITION', [2, and(
      mutable(() => v('evtype')), and(gt(v('valueRef827'), n(0)),
        eq(row('RefData826', v('valueRef827')), v('ev')))
    )]);

    // Bind mutable arguments to the caller's reference at argument evaluation,
    // before shadowing the caller name with a same-named parameter.
    const refs = 'Call argument references';
    const base = 'Call argument reference bases';
    for (const list of [refs, base]) g.gen.addList('Interpreter', list, []);
    const last = list => row(list, s('last'));
    const add = (x, y) => g.op('add', x, y);
    const callerRef = 'capture argument reference %s %s';
    g.body(g.define(callerRef, ['lo', 'hi']), [
      branch(mutable(() => v('evtype')), [
        branch(and(eq(a('lo'), a('hi')), eq(kind(a('lo')), s('I'))), [
          call('cellDepth763'),
          call('refGet826 %s %s %s', tok(a('lo')), v('ev'), v('cd763')),
          set('valueRef827', v('rId826'))
        ]),
        branch(eq(row('RefData826', v('valueRef827')), v('ev')), [stop()])
      ]),
      set('valueRef827', n(0))
    ]);
    // UArgV is saved and restored by the legacy call frame. Keep the side
    // data in its own stack so nested argument expressions cannot erase it.
    const trimArgs = 'trim call argument references %s';
    const trim = g.block('control_repeat_until', {
      CONDITION: [2, not(gt(g.len(refs), a('base')))]
    });
    g.sub(trim, [g.del(refs, s('last'))]);
    g.body(g.define(trimArgs, ['base']), [trim]);
    const enterCall = 'call user with preserved argument references %s %s %s';
    g.body(g.define(enterCall, ['fn', 'lo', 'hi']), [
      g.add(base, g.len(refs)),
      call('calluser %s %s %s', a('fn'), a('lo'), a('hi')),
      call(trimArgs, last(base)),
      g.del(base, s('last'))
    ]);
    const callSites = Object.entries(b).filter(([, block]) =>
      block.opcode === 'procedures_call' && block.mutation.proccode === 'calluser %s %s %s');
    const own = g.entries(g.proc(enterCall))[1];
    const prototype = b[b[g.proc(enterCall)].inputs.custom_block[1]].mutation;
    for (const [id, block] of callSites) {
      if (id === own) continue;
      const oldKeys = JSON.parse(block.mutation.argumentids);
      const newKeys = JSON.parse(prototype.argumentids);
      block.inputs = Object.fromEntries(newKeys.map((key, i) => [key, block.inputs[oldKeys[i]]]));
      block.mutation = { ...block.mutation, proccode: enterCall, argumentids: prototype.argumentids };
    }
    // Keep a reference column aligned with the existing argument records.
    // Only the two normal expression paths can produce a proven reference.
    const refRow = index => row(refs, add(last(base), v(index)));
    const bindArg = index => branch(and(
      and(gt(g.len(base), n(0)), gt(refRow(index), n(0))),
      and(mutable(() => row('UArgT', v(index))),
        eq(row('RefData826', refRow(index)), row('UArgV', v(index))))
    ), [
      call('bindRef827 %s %s', row('FnPar', v('fu')), refRow(index))
    ]);
    for (const [id, lo, hi] of [
      ['bdataad_ga9njxuu7', () => add(v('fplo'), n(2)), () => v('fphi')],
      ['bdataad_gabretk1b', () => v('fplo'), () => v('fphi')]
    ]) {
      before(id, [call(callerRef, lo(), hi()), g.add(refs, v('valueRef827'))]);
    }
    for (const id of ['bdataad_gcequrcgi', 'bdataad_gbmoqbscq', 'bdataad_rgom5jy51', 'bdataad_nskf0nla3']) {
      before(id, [g.add(refs, n(0))]);
    }
    after('bdatade_rviek1jop', [call(trimArgs, last(base))]);
    for (const [id, index] of [['bproced_hj9tbd56q', 'kwq'], ['bproced_hj5u2sqpz', 'kwp']]) {
      after(id, [bindArg(index)]);
    }
    // Constructors must go through the same argument binder as ordinary
    // methods. A pre-evaluated single argument has already lost its source
    // coordinate by the time __init__ is called.
    replace('bwr_oe1iqavk1', []);
    after('bdatase_rgs9wdd6k', [set('valueRef827', n(0))]);
    for (const id of ['bdataad_gcequrcgi', 'bdataad_gbmoqbscq', 'bdataad_rgom5jy51']) {
      const record = b[id].parent;
      if (b[record].opcode === 'data_addtolist' && b[record].fields.LIST[0] === refs) {
        g.plug(record, 'ITEM', g.rep(v('itemRef827')));
      }
    }

    // Use the function parameter representation for lambda *args and
    // **kwargs too so the shared call binder can bind the named slots.
    g.body('bdatade_21fs2ufk2', [g.clear('DefDef'), ...g.entries('bdatade_21fs2ufk2')]);
    replace('bdataad_22l7w73tt', [
      branch(or(eq(tok(v('rlflo')), s('*')), eq(tok(v('rlflo')), s('**'))), [
        g.add('DefPar', join(tok(v('rlflo')), tok(add(v('rlflo'), n(1)))))
      ], [g.add('DefPar', tok(v('rlflo')))])
    ]);
    for (const id of ['bcontro_20sv91k9m', 'bcontro_20zq0c2di', 'bcontro_217dnh1ye',
      'bcontro_21siytjwp', 'bcontro_21zsfywgh']) {
      guard(id, eq(kind(v('fk2')), s('O')));
    }

    // Class decorators run after the class suite finishes. Give the shared
    // decorator runner a real class-valued binding and preserve the row
    // registers used by the outer statement dispatcher.
    const classDecor = 'apply class decorators %s %s';
    g.body(g.define(classDecor, ['name', 'line']), [
      branch(and(gt(g.len('Decorator value'), n(0)),
        eq(last('Decorator scope'), add(last('FrGen'), n(0)))), [
        call('egSave764'),
        g.add('VStack', v('dest')), g.add('VStack', v('pending')),
        call('assign %s %s %s', a('name'), a('name'), s('C')),
        call('apply pending decorators %s %s', a('name'), add(last('FrGen'), n(0))),
        set('pending', last('VStack')), g.del('VStack', s('last')),
        set('dest', last('VStack')), g.del('VStack', s('last')),
        set('pc', a('line')), call('egRestore764')
      ])
    ]);
    after('bdatase_4yqf2n1ml', [call(classDecor, tok(n(2)), v('pc'))]);

    // User classes may allocate and return a previously existing instance.
    // Supply cls as the first argument, then run __init__ only for an
    // instance of the class (or a subclass) returned by __new__.
    const allocate = 'construct using class new %s %s %s';
    const copySpan = 'copy token span from saved source %s %s';
    const cursor = reg('Constructor argument source row');
    g.body(g.define(copySpan, ['lo', 'hi']), [
      set(cursor, add(sub(g.len('EG764Tok'), last('EG764Len')), a('lo'))),
      g.repeat(add(sub(a('hi'), a('lo')), n(1)), [
        g.add('Tok', row('EG764Tok', v(cursor))), g.add('Kind', row('EG764Kind', v(cursor))),
        g.change(cursor, 1)
      ])
    ]);
    const clsTemp = '@new class argument';
    const saved = ['ev', 'evtype', 'evK'];
    g.body(g.define(allocate, ['cls', 'lo', 'hi']), [
      call('egSave764'),
      call('assign %s %s %s', s(clsTemp), a('cls'), s('C')),
      g.add('Tok', s(clsTemp)), g.add('Kind', s('I')),
      branch(not(gt(a('lo'), a('hi'))), [g.add('Tok', s(',')), g.add('Kind', s('O'))]),
      call(copySpan, a('lo'), a('hi')),
      set('count', g.len('Tok')),
      call(enterCall, join(a('cls'), s('.__new__')), n(1), g.len('Tok')),
      ...saved.map(name => g.add('VStack', v(name))),
      call('egDrop764 %s', s(clsTemp)), call('egRestore764'),
      ...saved.slice().reverse().flatMap(name => [set(name, last('VStack')), g.del('VStack', s('last'))]),
      branch(and(good(), eq(v('evtype'), s('O'))), [
        set('p2c1', row('InstCls', v('ev'))), set('p2c2', a('cls')), call('isanc'),
        branch(eq(v('p2r'), n(1)), [
          call('nameHas776FnName %s', join(row('InstCls', v('ev')), s('.__init__'))),
          branch(eq(v('cs776found'), n(1)), [
            g.add('VStack', v('ev')), call('callmeth %s %s %s %s', v('ev'), s('__init__'), a('lo'), a('hi')),
            ...result(last('VStack'), 'O'), g.del('VStack', s('last'))
          ])
        ])
      ])
    ]);
    before('bwr_ocorgzvyw', [
      call('nameHas776FnName %s', join(a('fn'), s('.__new__'))),
      branch(eq(v('cs776found'), n(1)), [call(allocate, a('fn'), a('lo'), a('hi')), stop()])
    ]);
    // super().__new__ in an ordinary class delegates to the object
    // allocator instead of the ExceptionGroup-only allocator.
    const superNew = 'allocate through super new %s';
    g.body(g.define(superNew, ['args']), [
      call('listitem %s %s', a('args'), n(1)),
      branch(eq(v('evtype'), s('C')), [
        set('p2c1', v('ev')), set('p2c2', s('BaseExceptionGroup')), call('isanc'),
        branch(eq(v('p2r'), n(0)), [call('allocate default object %s', a('args')), stop()])
      ]),
      call('egBaseNew764 %s', a('args'))
    ]);
    replace('bproced_1gpofrste', [
      branch(eq(tok(a('lo')), s('super')), [call(superNew, v('ev'))], [
        call('egBaseNew764 %s', v('ev'))
      ])
    ]);

    // Keep referenced mutable children when wrapping iteration results or
    // reordering a sequence with a key. The elements are not copied.
    for (const id of ['bproced_1z4i401wm', 'bproced_bt25obqug',
      'bdatase_7cynvpodw', 'bdatase_7c6ok15da']) {
      before(id, [packItem()]);
    }
    g.plug('bcontro_15k26n7gp', 'CONDITION',
      [2, and(gt(a('ref'), n(0)), mutable(() => a('type')))]);
    g.plug('bcontro_1v75is8rb', 'CONDITION',
      [2, and(mutable(() => v('evtype')), gt(itemNumber('ExportKeys827', row('Names', v('found'))), n(0)))]);

    // Subscript deletion mutates the original container. Preserve reference
    // records for the unaffected children while rebuilding its contents.
    const deletedRef = reg('Deletion receiver reference');
    before('bproced_17mit01d39', [set('valueRef827', n(0))]);
    after('bdatase_17mowpttid', [set(deletedRef, v('valueRef827'))]);
    for (const id of ['bdatase_17nncd0ern', 'bdatase_17ojad5ra2']) before(id, [packItem()]);
    replace('bproced_17p31ebgnz', [
      branch(gt(v(deletedRef), n(0)), [
        call('path commit reference %s %s %s', v(deletedRef), v('z750acc'), v('z750vt'))
      ], [call('pathset %s %s %s %s', n(2), sub(v('z750br'), n(1)), v('z750vt'), v('z750acc'))])
    ]);

    // Use the Round 18 bytes representation for source literals, integer
    // conversion and sequence operations as well as str.encode().
    const bytes = '¤';
    const hex = '0123456789abcdef';
    const hexByte = value => join(letter(add(floor(div(value(), n(16))), n(1)), s(hex)),
      letter(add(mod(value(), n(16)), n(1)), s(hex)));
    const byteOffset = index => add(mul(index, n(2)), n(1));
    const byteLength = data => div(length(data), n(2));
    const appendByte = (buffer, value) => set(buffer, join(v(buffer), hexByte(value)));
    const byteLiteral = 'convert literal text to bytes %s';
    const buffer = reg('Bytes conversion buffer');
    const pos = reg('Bytes conversion position');
    g.body(g.define(byteLiteral, ['data']), [
      set(buffer, s('')), set(pos, n(1)),
      g.repeat(length(a('data')), [
        call('uOrd829 %s %s', letter(v(pos), a('data')), s('S')),
        branch(gt(v('ev'), n(255)), [fail('SyntaxError: bytes can only contain ASCII literal characters'), stop()]),
        appendByte(buffer, () => v('ev')), g.change(pos, 1)
      ]),
      ...result(v(buffer), bytes)
    ]);
    const literal = reg('Reading bytes literal');
    const quote = value => or(eq(value(), v('dq')), eq(value(), s("'")));
    before('bcontro_mv9o4p8do', [
      set(literal, n(0)),
      branch(and(eq(v('ec'), s('b')), quote(() => letter(add(v('ep'), n(1)), a('source')))), [
        set(literal, n(1)), g.change('ep', 1), set('ec', letter(v('ep'), a('source')))
      ])
    ]);
    for (const [data, type] of [['YF2TW8j]VD~rDGzgGry4', 'G1]/HK7^q7;1@=0ve@~A'],
      ['bdataad_mv7mibw52', 'bdataad_mv8x4gu8t']]) {
      replace(data, [branch(eq(v(literal), n(1)), [
        call(byteLiteral, v('et')), g.add('Tok', v('ev')), g.add('Kind', s(bytes))
      ], [g.add('Tok', v('et')), g.add('Kind', s('S'))])]);
      replace(type, []);
    }
    guard('CpHh;7{J4j|4v?xm^w?s', not(eq(v('evtype'), s(bytes))));

    const repeatBytes = 'repeat bytes value %s %s';
    g.body(g.define(repeatBytes, ['data', 'count']), [
      branch(gt(mul(length(a('data')), a('count')), n(32768)), [fail('LimitError: bytes value exceeds limit'), stop()]),
      set(buffer, s('')),
      g.repeat(a('count'), [set(buffer, join(v(buffer), a('data')))]),
      ...result(v(buffer), bytes), set('valueRef827', n(0))
    ]);
    const integer = (type, value) => or(eq(type(), s('B')), and(eq(type(), s('N')),
      not(g.contains(value(), s('.')))));
    before('bcontro_9qjav83n', [
      branch(or(eq(a('lefttype'), s(bytes)), eq(v('evtype'), s(bytes))), [
        branch(and(eq(a('op'), s('+')), and(eq(a('lefttype'), s(bytes)), eq(v('evtype'), s(bytes)))), [
          ...result(join(a('leftval'), v('ev')), bytes), set('valueRef827', n(0)), stop()
        ]),
        branch(eq(a('op'), s('*')), [
          branch(and(eq(a('lefttype'), s(bytes)), integer(() => v('evtype'), () => v('ev'))), [
            call(repeatBytes, a('leftval'), v('ev')), stop()
          ]),
          branch(and(eq(v('evtype'), s(bytes)), integer(() => a('lefttype'), () => a('leftval'))), [
            call(repeatBytes, v('ev'), a('leftval')), stop()
          ])
        ])
      ])
    ]);

    const byteGet = 'get byte at sequence index %s %s %s';
    g.body(g.define(byteGet, ['data', 'lo', 'hi']), [
      call('evalCtx828 %s %s %s', a('lo'), a('hi'), n(0)),
      branch(not(good()), [stop()]),
      branch(not(integer(() => v('evtype'), () => v('ev'))), [
        fail('TypeError: byte indices must be integers'), stop()
      ]),
      set(pos, v('ev')),
      branch(lt(v(pos), n(0)), [set(pos, add(v(pos), byteLength(a('data'))))]),
      branch(or(lt(v(pos), n(0)), not(lt(v(pos), byteLength(a('data'))))), [
        fail('IndexError: index out of range'), stop()
      ]),
      call('byte at hexadecimal offset %s %s', a('data'), byteOffset(v(pos))),
      set('valueRef827', n(0))
    ]);
    g.plug('bcontro_avvyr4xp', 'CONDITION', [2, and(not(eq(v('xb'), s(bytes))), b.bcontro_avvyr4xp.inputs.CONDITION[1])]);
    before('bcontro_dzpbwpck', [branch(eq(v('xb'), s(bytes)), [
      branch(eq(v('xcol'), n(0)), [call(byteGet, v('xa'), add(v('xbr'), n(1)), sub(a('hi'), n(1)))], [
        branch(eq(v('xcol2'), n(0)), [set('xcol2', a('hi'))]),
        call('slice831 %s %s %s %s %s %s %s', v('xa'), s(bytes), n(0),
          add(v('xbr'), n(1)), sub(a('hi'), n(1)), v('xcol'), v('xcol2'))
      ]), stop()
    ])]);
    before('bcontro_5ku9ppw7', [branch(eq(a('kind'), s(bytes)), [
      set('uLen829', byteLength(a('data')))
    ])]);
    const sliceItem = 'append byte to slice %s %s';
    g.body(g.define(sliceItem, ['data', 'index']), [
      set('uOut829', join(v('uOut829'), join(letter(byteOffset(a('index')), a('data')),
        letter(add(byteOffset(a('index')), n(1)), a('data')))))
    ]);
    const walk = 'bcontro_6zb4g9mv';
    g.sub(walk, [
      branch(eq(a('kind'), s(bytes)), [call(sliceItem, a('data'), v('uPos829'))], ['bcontro_b3iv33tg']),
      'bdatach_6yrppcmo'
    ]);

    const fromSequence = 'construct bytes from iterable %s %s';
    const total = reg('Bytes conversion length');
    const bytesItems = 'encode iterable bytes elements %s';
    g.body(g.define(bytesItems, ['items']), [
      call('listlen %s', a('items')), set(total, v('ev')),
      set(buffer, s('')), set(pos, n(1)),
      g.repeat(v(total), [
        call('listitem %s %s', a('items'), v(pos)),
        branch(not(integer(() => v('evtype'), () => v('ev'))), [fail('TypeError: byte must be an integer'), stop()]),
        branch(or(lt(v('ev'), n(0)), gt(v('ev'), n(255))), [fail('ValueError: bytes must be in range(0, 256)'), stop()]),
        appendByte(buffer, () => v('ev')), g.change(pos, 1)
      ]),
      ...result(v(buffer), bytes)
    ]);
    g.body(g.define(fromSequence, ['data', 'type']), [
      branch(eq(a('type'), s(bytes)), [...result(a('data'), bytes), stop()]),
      branch(integer(() => a('type'), () => a('data')), [
        branch(lt(a('data'), n(0)), [fail('ValueError: negative count'), stop()]),
        call(repeatBytes, s('00'), a('data')), stop()
      ]),
      set('ev', a('data')), set('evtype', a('type')), call('material830'),
      branch(good(), [call(bytesItems, v('ev'))])
    ]);
    const bytesCall = 'call bytes builtin %s %s';
    g.body(g.define(bytesCall, ['lo', 'hi']), [
      branch(gt(a('lo'), a('hi')), [...result(s(''), bytes), stop()]),
      call('evalCtx828 %s %s %s', a('lo'), a('hi'), n(0)),
      branch(good(), [call(fromSequence, v('ev'), v('evtype'))])
    ]);
    const finish = () => [
      set('fnlimit', last('Expression depth entries')), g.del('Expression depth entries', s('last')), stop()
    ];
    const callEnd = (open, hi) => call('callEnd830 %s %s', open, hi);
    after('bdataad_32ntwqp', [
      branch(and(eq(kind(a('lo')), s('I')), and(eq(tok(a('lo')), s('bytes')),
        and(eq(tok(add(a('lo'), n(1))), s('(')), eq(tok(a('hi')), s(')'))))), [
        call('nameEq776 %s %s', tok(a('lo')), s('bytes')),
        branch(eq(v('cs776ok'), n(1)), [
          call('lookup %s', tok(a('lo'))),
          branch(eq(v('found'), n(0)), [callEnd(add(a('lo'), n(1)), a('hi')),
            branch(eq(v('scanEnd830'), a('hi')), [call(bytesCall, add(a('lo'), n(2)), sub(a('hi'), n(1))), ...finish()])
          ])
        ])
      ])
    ]);

    // Exhausting a generator at a shared loop boundary must leave the
    // enclosing loop at that same source row.
    before('bproced_pg11hbku', [g.add('VStack', v('pc')), g.add('VStack', v('lbz'))]);
    after('bproced_pg11hbku', [
      set('lbz', last('VStack')), g.del('VStack', s('last')),
      branch(eq(v('lazyEOF827'), n(1)), [set('pc', last('VStack'))]),
      g.del('VStack', s('last'))
    ]);
    before('bproced_nfcsofx3', [set('itemRef827', n(0))]);
    replace('bproced_okiym5n4', [
      call('bind iteration value %s %s %s %s', a('name'), v('ev'), v('evtype'), v('itemRef827'))
    ]);
    before('bdatase_ctvsz1c4', [packItem()]);

    // Functions assigned to classes participate in instance method lookup,
    // including functions installed by a class decorator.
    after('bproced_1wtruxes9', [
      call('nameHas776ClsName %s', a('iid')),
      branch(eq(v('cs776found'), n(1)), [
        branch(eq(a('vt'), s('F')), [
          call('install dynamic method %s %s %s', a('iid'), a('nm'), a('vv'))
        ], [
          set(existing, itemNumber('Dynamic method key', join(a('iid'), join(s('.'), a('nm'))))),
          branch(gt(v(existing), n(0)), [
            g.del('Dynamic method key', v(existing)), g.del('Dynamic method function', v(existing))
          ])
        ])
      ])
    ]);
    const unbound = '@unbound:';
    const readClass = 'resolve class function attribute %s %s';
    g.body(g.define(readClass, ['class', 'name']), [
      call('nameHas776FnName %s', join(a('class'), join(s('.'), a('name')))),
      branch(eq(v('cs776found'), n(1)), [
        ...result(join(s(unbound), a('name')), 'M'), stop()
      ]),
      fail('AttributeError: class attribute not found')
    ]);
    replace('bproced_1thw1p64x', [call(readClass, a('class'), a('name'))]);
    replace('bproced_dgqazghvt', [call(readClass, v('iid'), tok(add(a('lo'), n(2))))]);
    before('bproced_1x3dwzfwh', [
      call('nameHas776ClsName %s', v('iid')),
      branch(and(eq(v('cs776found'), n(1)), eq(v('cax2'), s('F'))), [
        call('install dynamic method %s %s %s', v('iid'), tok(n(3)), v('cax'))
      ])
    ]);
    const invokeUnbound = 'invoke unbound instance method %s %s %s';
    const comma = reg('Unbound receiver argument end');
    g.body(g.define(invokeUnbound, ['name', 'lo', 'hi']), [
      branch(gt(a('lo'), a('hi')), [fail('TypeError: unbound method requires a receiver'), stop()]),
      call('hascomma %s %s', a('lo'), a('hi')),
      branch(eq(v('tqhcm'), n(1)), [set(comma, v('tqcpz'))], [set(comma, add(a('hi'), n(1)))]),
      g.add('VStack', v(comma)),
      call('evalCtx828 %s %s %s', a('lo'), sub(v(comma), n(1)), n(0)),
      set(comma, last('VStack')), g.del('VStack', s('last')),
      branch(good(), [
        branch(eq(v('evtype'), s('O')), [
          call('callmeth %s %s %s %s', v('ev'), a('name'), add(v(comma), n(1)), a('hi'))
        ], [fail('TypeError: unbound method requires an instance receiver')])
      ])
    ]);
    after(g.proc('callBound787 %s %s %s'), [
      call('substr %s %s %s', a('m'), n(1), n(unbound.length)),
      branch(eq(v('ev'), s(unbound)), [
        call('substr %s %s %s', a('m'), n(unbound.length + 1), length(a('m'))),
        call(invokeUnbound, v('ev'), a('lo'), a('hi')), stop()
      ])
    ]);
    g.plug('bcontro_17uffskshk', 'CONDITION',
      [2, or(eq(v('evtype'), s('F')), eq(v('evtype'), s('M')))]);

    // Legacy list methods read Values directly after lookup. A lexical
    // frame can hold an older serialized snapshot of the same object.
    // Resolve the reference before those consumers use the Values row.
    const refresh = g.block('data_replaceitemoflist', {
      INDEX: g.rep(v('found')), ITEM: g.rep(row('RefData826', v('rId826')))
    }, g.gen.LISTF('Values'));
    after('bproced_xa0f7o4g', [
      branch(and(gt(v('found'), n(0)), and(mutable(() => row('Types', v('found'))),
        gt(itemNumber('ExportKeys827', a('vn')), n(0)))), [
        call('cellDepth763'), call('refFind826 %s %s', a('vn'), v('cd763')),
        branch(gt(v('rId826'), n(0)), [refresh])
      ])
    ]);

    // Several calls can be waiting for arguments at once. Resolve names
    // in the nearest executing frame, skipping every pending binder.
    const pendingFrames = g.block('control_repeat_until', {
      CONDITION: [2, or(not(gt(v('cd763'), n(0))), not(eq(row('UleC', v('cd763')), n(1))))]
    });
    g.sub(pendingFrames, [g.change('cd763', -1)]);
    replace('bcontro_nn4ab2zc', [pendingFrames]);

    // A comprehension target shadows an already bound name in its owning
    // frame. Do not restore the outer cell over the temporary binding.
    const scopePos = reg('Comprehension lookup scope');
    const shadowPos = reg('Comprehension lookup binding');
    const skipOuter = 'find comprehension shadow %s %s';
    const shadows = g.block('control_repeat_until', {
      CONDITION: [2, not(gt(v(shadowPos), n(0)))]
    });
    g.sub(shadows, [
      set(scopePos, itemNumber('CompFrame827', row('CompScope827', v(shadowPos)))),
      branch(and(gt(v(scopePos), n(0)),
        eq(row('Comprehension reference owner', v(scopePos)), add(n(0), row('FrGen', a('depth'))))), [
        call('nameEq776 %s %s', row('CompVar827', v(shadowPos)), a('name')),
        branch(eq(v('cs776ok'), n(1)), [stop()])
      ]),
      g.change(shadowPos, -1)
    ]);
    g.body(g.define(skipOuter, ['name', 'depth']), [
      set(shadowPos, g.len('CompVar827')), shadows
    ]);
    after('bproced_w91htqfs', [
      branch(and(gt(g.len('CompFrame827'), n(0)), gt(v('found'), n(0))), [
        call(skipOuter, a('name'), v('cd763')),
        branch(gt(v(shadowPos), n(0)), [stop()])
      ])
    ]);

    // format(value, spec) creates a new replacement-field parser. Do not
    // inherit the numbering mode of a previous str.format() call.
    for (const id of ['bproced_14yqyrl651', 'bproced_151ah46odc']) {
      before(id, [set('fwm', s(''))]);
    }

    // Retain a proven reference when a literal stores a mutable value
    // read through a subscript. Re-encoding its snapshot detaches it.
    for (const id of ['bproced_1mxcq645', 'bproced_1o4yd52q', 'bproced_1041w1qtz',
      'bproced_112671ysn', 'bproced_46vuldyus']) {
      before(id, [set('valueRef827', n(0))]);
    }
    const preserve = 'pack evaluated container reference %s %s %s %s';
    g.body(g.define(preserve, ['lo', 'hi', 'data', 'type']), [
      branch(and(gt(v('valueRef827'), n(0)), eq(row('RefData826', v('valueRef827')), a('data'))), [
        set('ev', v('valueRef827')),
        branch(eq(a('type'), s('D')), [set('evtype', s('&'))], [set('evtype', s('!'))]),
        stop()
      ]),
      call('packRef827 %s %s %s %s', a('lo'), a('hi'), a('data'), a('type'))
    ]);
    const preservePrototype = b[b[g.proc(preserve)].inputs.custom_block[1]].mutation;
    for (const id of ['bproced_1t4lusx62', 'bproced_1tdk1ui6e', 'bproced_1tkyp51u2',
      'bproced_1tqolewu9', 'bproced_9w3f9eur']) {
      const block = b[id];
      const oldKeys = JSON.parse(block.mutation.argumentids);
      const newKeys = JSON.parse(preservePrototype.argumentids);
      block.inputs = Object.fromEntries(newKeys.map((key, i) => [key, block.inputs[oldKeys[i]]]));
      block.mutation = { ...block.mutation, proccode: preserve, argumentids: preservePrototype.argumentids };
    }
    // A mutable set stored as a mapping value needs the same references
    // as a list or dict. The reference codec already retains its set type.
    g.plug('bcontro_a0xd96qn', 'CONDITION', [2, mutable(() => v('dgb'))]);
    g.plug('bcontro_efao38tq', 'CONDITION', [2, mutable(() => v('evtype'))]);
    after('bdatase_9an3kg6ol', [set('valueRef827', n(0))]);
    for (const id of ['bcontro_abcjdl4x', 'bcontro_amu7vwwn']) {
      g.plug(id, 'CONDITION', [2, and(gt(v('itemRef827'), n(0)), mutable(() => v('evtype')))]);
    }
    before('bproced_at638k5im', [set('valueRef827', n(0))]);
    before('bproced_at83b16b8', [
      branch(mutable(() => v('evtype')), [
        call('pack comprehension item %s %s %s %s %s',
          add(v('cdsub'), n(1)), a('be'), v('ev'), v('evtype'), v('valueRef827'))
      ])
    ]);
    // Mutating set methods publish to the reference before the binding is
    // read again. Otherwise a dict.values() iterator sees the old set.
    before('bproced_h8bqmpm0', [
      call('refFind826 %s %s', a('nm'), g.len('FrGen')),
      branch(gt(v('rId826'), n(0)), [
        g.block('data_replaceitemoflist', {
          INDEX: g.rep(v('rId826')), ITEM: g.rep(v('ev'))
        }, g.gen.LISTF('RefData826'))
      ])
    ]);

    // Conditional selection can return an alias to either branch. Carry
    // that identity even when the selected variable was never packed.
    const select = 'evaluate selected expression %s %s %s';
    g.body(g.define(select, ['lo', 'hi', 'context']), [
      set('valueRef827', n(0)),
      call('evalCtx828 %s %s %s', a('lo'), a('hi'), a('context')),
      branch(and(good(), and(mutable(() => v('evtype')),
        and(eq(a('lo'), a('hi')), eq(kind(a('lo')), s('I'))))), [
        call('cellDepth763'),
        call('refGet826 %s %s %s', tok(a('lo')), v('ev'), v('cd763')),
        set('valueRef827', v('rId826'))
      ])
    ]);
    replace('bproced_5mubvg7b', [call(select, a('lo'), sub(v('tifs'), n(1)), a('context828'))]);
    replace('bproced_5pk4a1w3', [call(select, add(v('tels'), n(1)), a('hi'), a('context828'))]);

    // An index/count argument can itself slice a sequence or call another
    // method. Preserve the search receiver and scan bounds during evaluation.
    const searchArg = 'evaluate sequence search argument %s %s %s';
    const searchState = ['xa', 'lmeth', 'x7tup', 'mcut', 'mcut2', 'lsstart', 'lsend'];
    g.body(g.define(searchArg, ['lo', 'hi', 'context']), [
      ...searchState.map(name => g.add('VStack', v(name))),
      call('evalCtx828 %s %s %s', a('lo'), a('hi'), a('context')),
      ...searchState.slice().reverse().flatMap(name => [set(name, last('VStack')), g.del('VStack', s('last'))])
    ]);
    for (const arm of ['bcontro_jkun25re0', 'v5:Interpreter:1754']) {
      for (const slot of ['SUBSTACK', 'SUBSTACK2']) {
        for (const id of g.within(b[arm].inputs[slot][1],
          block => block.mutation?.proccode === 'evalCtx828 %s %s %s' && block.opcode === 'procedures_call')) {
          const block = b[id];
          const proto = b[b[g.proc(searchArg)].inputs.custom_block[1]].mutation;
          const oldKeys = JSON.parse(block.mutation.argumentids);
          block.inputs = Object.fromEntries(JSON.parse(proto.argumentids).map((key, i) => [key, block.inputs[oldKeys[i]]]));
          block.mutation = { ...block.mutation, proccode: searchArg, argumentids: proto.argumentids };
        }
      }
    }
    const byteOrder = reg('Integer byte order');
    const integerValue = reg('Integer byte conversion value');
    const unsigned = (type, value) => or(eq(type(), s('J')), integer(type, value));
    const orderOk = () => or(eq(v(byteOrder), s('little')), eq(v(byteOrder), s('big')));
    const fromBytes = 'decode unsigned integer bytes %s %s';
    const digit = reg('Integer byte value');
    g.body(g.define(fromBytes, ['data', 'order']), [
      set(integerValue, n(0)),
      branch(eq(a('order'), s('big')), [set(pos, n(1))], [set(pos, sub(length(a('data')), n(1)))]),
      g.repeat(byteLength(a('data')), [
        call('byte at hexadecimal offset %s %s', a('data'), v(pos)),
        set(digit, v('ev')),
        branch(lt(v(integerValue), n(30000000000000)), [
          set(integerValue, add(mul(v(integerValue), n(256)), v(digit)))
        ], [
          call('bgmul %s %s', v(integerValue), n(256)),
          call('bgadd %s %s', v('bge'), v(digit)),
          set(integerValue, v('bge'))
        ]),
        branch(eq(a('order'), s('big')), [g.change(pos, 2)], [g.change(pos, -2)])
      ]),
      ...result(v(integerValue), 'J'), call('jnorm263')
    ]);
    const fromArgs = 'int from_bytes arguments %s';
    g.body(g.define(fromArgs, ['args']), [
      call('listlen %s', a('args')),
      branch(or(lt(v('ev'), n(1)), gt(v('ev'), n(2))), [
        fail('TypeError: from_bytes() requires data and optional byteorder'), stop()
      ]),
      set(byteOrder, s('big')),
      branch(eq(v('ev'), n(2)), [
        call('listitem %s %s', a('args'), n(2)), set(byteOrder, v('ev')),
        branch(not(and(eq(v('evtype'), s('S')), orderOk())), [
          fail("ValueError: byteorder must be 'little' or 'big'"), stop()
        ])
      ]),
      call('listitem %s %s', a('args'), n(1)),
      branch(not(eq(v('evtype'), s(bytes))), [
        branch(unsigned(() => v('evtype'), () => v('ev')), [
          fail('TypeError: cannot convert int to bytes'), stop()
        ]),
        call(fromSequence, v('ev'), v('evtype'))
      ]),
      branch(good(), [call(fromBytes, v('ev'), v(byteOrder))])
    ]);

    const toBytes = 'encode unsigned integer bytes %s %s';
    g.body(g.define(toBytes, ['value', 'args']), [
      call('listlen %s', a('args')),
      branch(gt(v('ev'), n(2)), [fail('TypeError: to_bytes() takes at most 2 positional arguments'), stop()]),
      set(byteOrder, s('big')),
      branch(eq(v('ev'), n(2)), [
        call('listitem %s %s', a('args'), n(2)), set(byteOrder, v('ev')),
        branch(not(and(eq(v('evtype'), s('S')), orderOk())), [
          fail("ValueError: byteorder must be 'little' or 'big'"), stop()
        ])
      ]),
      set(total, n(1)),
      branch(gt(length(a('args')), n(0)), [
        call('listitem %s %s', a('args'), n(1)),
        branch(not(integer(() => v('evtype'), () => v('ev'))), [fail('TypeError: length must be an integer'), stop()]),
        set(total, v('ev'))
      ]),
      branch(lt(v(total), n(0)), [fail('ValueError: length argument must be non-negative'), stop()]),
      branch(gt(v(total), n(16384)), [fail('LimitError: bytes value exceeds limit'), stop()]),
      branch(lt(a('value'), n(0)), [fail("OverflowError: can't convert negative int to unsigned"), stop()]),
      set(buffer, s('')), set(integerValue, a('value')),
      g.repeat(v(total), [
        call('divide decimal digits by small integer %s %s', v(integerValue), n(256)),
        set(integerValue, v('bgq')),
        branch(eq(v(byteOrder), s('big')), [
          set(buffer, join(hexByte(() => v('bgr')), v(buffer)))
        ], [appendByte(buffer, () => v('bgr'))])
      ]),
      branch(not(eq(v(integerValue), n(0))), [fail('OverflowError: int too big to convert'), stop()]),
      ...result(v(buffer), bytes)
    ]);
    const toArgs = 'evaluate int to_bytes arguments %s %s %s';
    g.body(g.define(toArgs, ['value', 'lo', 'hi']), [
      call('ex232args %s %s', a('lo'), a('hi')),
      branch(good(), [call(toBytes, a('value'), v('ev'))])
    ]);
    const byteMethod = 'evaluate to_bytes receiver %s %s %s';
    g.body(g.define(byteMethod, ['lo', 'dot', 'hi']), [
      call('evalCtx828 %s %s %s', a('lo'), sub(a('dot'), n(1)), n(0)),
      branch(good(), [
        branch(unsigned(() => v('evtype'), () => v('ev')), [
          call(toArgs, v('ev'), add(a('dot'), n(3)), sub(a('hi'), n(1)))
        ], [fail("AttributeError: object has no attribute 'to_bytes'")])
      ])
    ]);
    const dot = reg('Integer to_bytes method token');
    after('bdataad_32ntwqp', [
      branch(and(eq(tok(a('lo')), s('int')), and(eq(tok(add(a('lo'), n(1))), s('.')),
        eq(tok(add(a('lo'), n(2))), s('from_bytes')))), [
        call('nameEq776 %s %s', tok(a('lo')), s('int')),
        branch(eq(v('cs776ok'), n(1)), [
          call('lookup %s', tok(a('lo'))),
          branch(eq(v('found'), n(0)), [
            callEnd(add(a('lo'), n(3)), a('hi')),
            branch(eq(v('scanEnd830'), a('hi')), [
              call('ex232args %s %s', add(a('lo'), n(4)), sub(a('hi'), n(1))),
              branch(good(), [call(fromArgs, v('ev'))]), ...finish()
            ])
          ])
        ])
      ]),
      branch(and(eq(tok(a('hi')), s(')')), gt(itemNumber('Tok', s('to_bytes')), n(0))), [
        call('zddot %s %s', a('lo'), a('hi')),
        set(dot, v('zdFound')),
        branch(and(gt(v(dot), a('lo')), eq(tok(add(v(dot), n(1))), s('to_bytes'))), [
          callEnd(add(v(dot), n(2)), a('hi')),
          branch(eq(v('scanEnd830'), a('hi')), [
            call(byteMethod, a('lo'), v(dot), a('hi')), ...finish()
          ])
        ])
      ])
    ]);

    return { removed: sweep(g.t) };
  }
};
