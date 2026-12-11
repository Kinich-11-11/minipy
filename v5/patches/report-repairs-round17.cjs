'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round17',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round17');
    const b = g.b;
    const v = name => g.v(name), a = name => g.arg(name);
    const s = value => g.text(value), n = value => g.num(value);
    const set = (name, value) => g.set(name, value);
    const call = (name, ...args) => g.call(name, ...args);
    const row = (name, i) => g.item(name, i), last = name => row(name, s('last'));
    const tok = i => row('Tok', i), kind = i => row('Kind', i);
    const eq = (x, y) => g.op('equals', x, y), lt = (x, y) => g.op('lt', x, y), gt = (x, y) => g.op('gt', x, y);
    const add = (x, y) => g.op('add', x, y), sub = (x, y) => g.op('subtract', x, y);
    const mul = (x, y) => g.op('multiply', x, y), div = (x, y) => g.op('divide', x, y);
    const mod = (x, y) => g.op('mod', x, y);
    const and = (x, y) => g.block('operator_and', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const or = (x, y) => g.block('operator_or', { OPERAND1: [2, x], OPERAND2: [2, y] });
    const not = x => g.block('operator_not', { OPERAND: [2, x] });
    const all = (...xs) => xs.reduce(and), any = (...xs) => xs.reduce(or);
    const oneOf = (x, ...values) => any(...values.map(value => eq(x(), s(value))));
    const join = (x, y) => g.block('operator_join', { STRING1: g.rep(x), STRING2: g.rep(y) });
    const letter = (i, x) => g.block('operator_letter_of', { LETTER: g.rep(i), STRING: g.rep(x) });
    const len = x => g.block('operator_length', { STRING: g.rep(x) });
    const math = (op, x) => g.block('operator_mathop', { NUM: g.rep(x) }, { OPERATOR: [op, null] });
    const floor = x => math('floor', x);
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
    const fail = message => call('fail %s', s(message));
    const result = (value, type) => [set('ev', value), set('evtype', s(type)), set('evK', s(''))];

    // Decimal integers use digit strings across the ordinary call, attribute,
    // and arithmetic entry points. Scratch number coercion erases low digits.
    const trimDecimal = 'canonical decimal integer %s';
    const firstDigit = register('Decimal first significant digit');
    g.body(g.define(trimDecimal, ['text']), [
      set(firstDigit, n(1)),
      branch(oneOf(() => letter(n(1), a('text')), '+', '-'), [g.change(firstDigit, 1)]),
      until(or(not(lt(v(firstDigit), len(a('text')))), not(eq(letter(v(firstDigit), a('text')), s('0')))), [
        g.change(firstDigit, 1)
      ]),
      call('substr %s %s %s', a('text'), v(firstDigit), len(a('text'))),
      branch(and(eq(letter(n(1), a('text')), s('-')), not(eq(v('ev'), s('0')))), [set('ev', join(s('-'), v('ev')))]),
      set('evtype', s('J')), call('jnorm263')
    ]);
    const integerInputType = register('Integer conversion input type');
    before('bwr_p0w7ye6sq', [set(integerInputType, v('evtype'))]);
    before('bwr_p24x9wv3b', [
      branch(and(eq(a('fn'), s('int')), oneOf(() => v(integerInputType), 'S', 'J')), [
        call(trimDecimal, v('ev')), set('pending', n(1)), stop()
      ])
    ]);

    const wideBaseDigit = 'append integer base digit %s %s %s';
    g.body(g.define(wideBaseDigit, ['value', 'base', 'digit']), [
      branch(lt(a('value'), n(100000000000000)), [
        set('bacc', add(mul(a('value'), a('base')), a('digit'))), stop()
      ]),
      call('bgmul %s %s', a('value'), a('base')),
      call('bgadd %s %s', v('bge'), a('digit')),
      set('bacc', v('bge'))
    ]);
    replace('bdatase_5wai9no2j', [call(wideBaseDigit, v('bacc'), a('b'), v('bd'))]);
    replace('bdatase_5wfsxanvw', [branch(not(eq(v('bacc'), n(0))), [set('bacc', join(s('-'), v('bacc')))])]);
    const typeDecimal = () => branch(gt(len(v('ev')), n(15)), [set('evtype', s('J')), call('jnorm263')]);
    after('bdatase_5wivbtaml', [typeDecimal()]);
    after('bdatase_5yn12xcrj', [branch(eq(v('nflt'), n(0)), [typeDecimal()])]);

    // Exact long division by a small positive integer. Each accumulator is
    // bounded by ten times the divisor, within Scratch's exact integer range.
    const smallDiv = 'divide decimal digits by small integer %s %s';
    const cursor = register('Decimal division digit'), partial = register('Decimal division partial');
    const digit = register('Decimal quotient digit');
    g.body(g.define(smallDiv, ['digits', 'divisor']), [
      set('bgq', s('')), set('bgr', n(0)), set(cursor, n(1)),
      g.repeat(len(a('digits')), [
        set(partial, add(mul(v('bgr'), n(10)), letter(v(cursor), a('digits')))),
        set(digit, floor(div(v(partial), a('divisor')))),
        set('bgr', sub(v(partial), mul(v(digit), a('divisor')))),
        branch(or(gt(v(digit), n(0)), gt(len(v('bgq')), n(0))), [set('bgq', join(v('bgq'), v(digit)))]),
        g.change(cursor, 1)
      ]),
      branch(eq(len(v('bgq')), n(0)), [set('bgq', s('0'))])
    ]);
    after(g.proc('bgdv %s %s'), [
      branch(and(gt(a('b'), n(0)), not(gt(a('b'), n(100000000)))), [
        call(smallDiv, a('a'), a('b')), stop()
      ])
    ]);
    guard('bcontro_ulpl5tt6t', not(eq(v('bgq'), s('0'))));
    guard('bcontro_ult1r9ccw', not(eq(v('bgr'), s('0'))));

    const intType = (type, value) => or(oneOf(type, 'J', 'B'), and(eq(type(), s('N')), not(any(
      g.contains(value(), s('.')), g.contains(value(), s('e')), g.contains(value(), s('n'))
    ))));
    const shift = 'shift decimal integer %s %s %s';
    const shiftValue = register('Shift magnitude'), shiftLeft = register('Remaining shift bits');
    const shiftSign = register('Shift input is negative'), shiftRemainder = register('Shift removed nonzero bits');
    const shiftPower = register('Shift chunk divisor'), shiftCount = register('Shift chunk bits');
    g.body(g.define(shift, ['op', 'value', 'count']), [
      branch(lt(a('count'), n(0)), [fail('ValueError: negative shift count'), stop()]),
      set(shiftSign, eq(letter(n(1), a('value')), s('-'))),
      set(shiftValue, a('value')),
      branch(eq(v(shiftSign), n(1)), [
        call('substr %s %s %s', a('value'), n(2), len(a('value'))), set(shiftValue, v('ev'))
      ]),
      set(shiftLeft, a('count')), set(shiftRemainder, n(0)),
      branch(all(eq(a('op'), s('<<')), gt(v(shiftLeft), n(54000)), not(eq(v(shiftValue), s('0')))), [
        fail('LimitError: value exceeds 16384 chars'), stop()
      ]),
      until(or(lt(v(shiftLeft), n(1)), eq(v(shiftValue), s('0'))), [
        set(shiftCount, v(shiftLeft)),
        branch(gt(v(shiftCount), n(26)), [set(shiftCount, n(26))]),
        set(shiftPower, n(1)),
        g.repeat(v(shiftCount), [set(shiftPower, mul(v(shiftPower), n(2)))]),
        branch(eq(a('op'), s('<<')), [
          call('bgmul %s %s', v(shiftValue), v(shiftPower)), set(shiftValue, v('bge'))
        ], [
          call(smallDiv, v(shiftValue), v(shiftPower)), set(shiftValue, v('bgq')),
          branch(not(eq(v('bgr'), n(0))), [set(shiftRemainder, n(1))])
        ]),
        set(shiftLeft, sub(v(shiftLeft), v(shiftCount)))
      ]),
      branch(eq(v(shiftSign), n(1)), [
        branch(eq(v(shiftRemainder), n(1)), [call('bgadd %s %s', v(shiftValue), n(1)), set(shiftValue, v('bge'))]),
        branch(not(eq(v(shiftValue), s('0'))), [set(shiftValue, join(s('-'), v(shiftValue)))])
      ]),
      ...result(v(shiftValue), 'J'), call('jnorm263')
    ]);
    before('bcontro_38pdwtd6z', [
      branch(not(and(intType(() => v('lt2'), () => a('leftval')), intType(() => v('evtype'), () => v('ev')))), [
        fail('TypeError: bitwise requires integers'), stop()
      ]),
      branch(any(oneOf(() => v('lt2'), 'J', 'B'), oneOf(() => v('evtype'), 'J', 'B'),
        gt(v('ev'), n(52)), gt(add(len(a('leftval')), v('ev')), n(15))), [
        call(shift, a('op'), a('leftval'), v('ev')), stop()
      ])
    ]);
    const bits = g.proc('integer bit length %s');
    const originalBits = g.entries(bits);
    g.body(bits, [
      branch(gt(len(a('value')), n(15)), [
        set('zbl', a('value')),
        branch(eq(letter(n(1), a('value')), s('-')), [
          call('substr %s %s %s', a('value'), n(2), len(a('value'))), set('zbl', v('ev'))
        ]),
        set('zbits', n(0)),
        until(lt(v('zbl'), n(67108864)), [
          call(smallDiv, v('zbl'), n(67108864)), set('zbl', v('bgq')), g.change('zbits', 26)
        ]),
        until(lt(v('zbl'), n(1)), [set('zbl', floor(div(v('zbl'), n(2)))), g.change('zbits', 1)]),
        ...result(v('zbits'), 'N'), stop()
      ]),
      ...originalBits
    ]);
    for (const id of ['bcontro_1uedp182', 'bcontro_2dyje400']) {
      g.plug(id, 'CONDITION', [2, and(intType(() => v('xb'), () => v('xa')), eq(tok(add(a('lo'), n(2))), s('bit_length')))]);
    }

    // Keep exact integers in formatting and exponentiation too.
    guard('bcontro_dwhc5i5pt', not(eq(a('vt'), s('J'))));
    after('bdatase_dwr7q75zy', [branch(eq(a('vt'), s('J')), [set('ptx', a('vv'))])]);
    guard('bcontro_dyndy98nu', not(eq(a('vt'), s('J'))));
    after('bcontro_dz8wyqght', [
      branch(eq(a('vt'), s('J')), [
        set('p15v', a('vv')),
        branch(eq(letter(n(1), a('vv')), s('-')), [
          set('p15x', s('-')), call('substr %s %s %s', a('vv'), n(2), len(a('vv'))), set('p15v', v('ev'))
        ])
      ])
    ]);
    replace('bdatase_dzdau6c8g', [
      branch(eq(a('vt'), s('J')), [
        call(smallDiv, v('p15v'), v('p15b')), set('p15d', v('bgr'))
      ], [set('p15d', mod(v('p15v'), v('p15b')))])
    ]);
    replace('bdatase_dzk4vh1kb', [
      branch(eq(a('vt'), s('J')), [set('p15v', v('bgq'))], [set('p15v', floor(div(v('p15v'), v('p15b'))))])
    ]);
    for (const id of ['bcontro_13utg2lmob', 'bcontro_13y2pfusym', 'bcontro_139o6a8yl6', 'bcontro_13aab13hy1']) {
      g.plug(id, 'CONDITION', [2, and(intType(() => v('evtype'), () => v('ev')), eq(tok(add(v('zdot'), n(1))), s('bit_length')))]);
    }
    before('bcontro_8obcfdoc', [
      branch(all(eq(a('op'), s('**')), eq(a('lefttype'), s('J')),
        intType(() => v('evtype'), () => v('ev')), not(lt(v('ev'), n(0))), lt(v('ev'), n(54000))), [
        call('bgpow %s %s', a('leftval'), v('ev')), call('jnorm263'), stop()
      ])
    ]);


    const isNegative = value => eq(letter(n(1), value), s('-'));
    before('bdatase_lrggn0j78', [
      branch(all(oneOf(() => a('op'), '/', '//', '*'),
        oneOf(() => v('lt2'), 'N', 'B'), oneOf(() => v('evtype'), 'N', 'B'),
        any(eq(a('op'), s('/')), g.contains(a('leftval'), s('.')), g.contains(v('ev'), s('.'))),
        not(oneOf(() => a('leftval'), 'inf', '-inf', 'nan')), not(oneOf(() => v('ev'), 'inf', '-inf', 'nan')),
        not(eq(isNegative(a('leftval')), isNegative(v('ev')))),
        or(and(eq(a('op'), s('*')), or(eq(a('leftval'), n(0)), eq(v('ev'), n(0)))),
          all(not(eq(a('op'), s('*'))), eq(a('leftval'), n(0)), not(eq(v('ev'), n(0)))))
      ), [...result(s('-0.0'), 'N'), stop()])
    ]);


    // A standalone dot is an operator. A decimal starts at a dot only
    // when the next character is a digit.
    const digitChar = value => and(gt(len(value()), n(0)), g.contains(s('0123456789'), value()));
    g.plug('},%%b!Ei(e{/8_f(gl]K', 'CONDITION', [2, or(
      digitChar(() => v('ec')),
      and(eq(v('ec'), s('.')), digitChar(() => letter(add(v('ep'), n(1)), a('source'))))
    )]);

    const replaceToken = (index, value) => g.block('data_replaceitemoflist', {
      INDEX: g.rep(index), ITEM: g.rep(value)
    }, g.gen.LISTF('Tok'));
    before('bcontro_16j5s3npqm', [
      branch(all(eq(v('z7augd'), n(0)), eq(kind(v('z7augi')), s('O')),
        oneOf(() => tok(v('z7augi')), '&', '|', '^', '//', '**', '<<', '>>'),
        eq(kind(add(v('z7augi'), n(1))), s('O')), eq(tok(add(v('z7augi'), n(1))), s('=')),
        eq(tok(sub(v('z7augi'), n(1))), s(']'))
      ), [
        replaceToken(v('z7augi'), join(tok(v('z7augi')), s('='))),
        g.del('Tok', add(v('z7augi'), n(1))), g.del('Kind', add(v('z7augi'), n(1))), g.change('count', -1)
      ])
    ]);
    const tuplePathDetection = 'bcontro_7yqaeh1h';
    g.plug(tuplePathDetection, 'CONDITION', [2, or(
      all(eq(kind(n(1)), s('I')), eq(kind(n(2)), s('O')), eq(tok(n(2)), s('['))),
      b[tuplePathDetection].inputs.CONDITION[1]
    )]);

    // The default-bearing min/max path can receive a parenthesized
    // generator with unpacking targets or multiple for clauses.
    const evaluateIterable = 'evaluate minmax iterable %s %s';
    g.body(g.define(evaluateIterable, ['lo', 'hi']), [
      branch(all(eq(kind(a('lo')), s('O')), eq(tok(a('lo')), s('(')), eq(kind(a('hi')), s('O')), eq(tok(a('hi')), s(')'))), [
        call('callEnd830 %s %s', a('lo'), a('hi')),
        branch(eq(v('scanEnd830'), a('hi')), [
          call('generator argument scan %s %s', add(a('lo'), n(1)), sub(a('hi'), n(1))),
          branch(eq(v('generator argument detected'), n(2)), [
            call('complist %s %s', add(a('lo'), n(1)), sub(a('hi'), n(1))), stop()
          ])
        ])
      ]),
      call('evalCtx828 %s %s %s', a('lo'), a('hi'), n(0))
    ]);
    replace('bproced_c2bgntn6', [
      call(evaluateIterable, a('lo'), sub(a('cut'), n(1)))
    ]);

    return { removed: sweep(g.t) };
  }
};
