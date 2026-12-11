'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = { id: 'report-repairs-round18', apply(project) {
  const g = new Graph(project, 'report-repairs-round18');
  const b = g.b;
  const v = name => g.v(name), a = name => g.arg(name);
  const s = value => g.text(value), n = value => g.num(value);
  const set = (name, value) => g.set(name, value);
  const call = (name, ...args) => g.call(name, ...args);
  const row = (name, i) => g.item(name, i), kind = i => row('Kind', i), tok = i => row('Tok', i);
  const eq = (x, y) => g.op('equals', x, y), lt = (x, y) => g.op('lt', x, y), gt = (x, y) => g.op('gt', x, y);
  const add = (x, y) => g.op('add', x, y), sub = (x, y) => g.op('subtract', x, y);
  const mul = (x, y) => g.op('multiply', x, y), div = (x, y) => g.op('divide', x, y);
  const mod = (x, y) => g.op('mod', x, y);
  const floor = x => g.block('operator_mathop', { NUM: g.rep(x) }, { OPERATOR: ['floor', null] });
  const and = (x, y) => g.block('operator_and', { OPERAND1: [2, x], OPERAND2: [2, y] });
  const or = (x, y) => g.block('operator_or', { OPERAND1: [2, x], OPERAND2: [2, y] });
  const not = x => g.block('operator_not', { OPERAND: [2, x] });
  const all = (...xs) => xs.reduce(and), any = (...xs) => xs.reduce(or);
  const oneOf = (value, ...choices) => any(...choices.map(choice => eq(value(), s(choice))));
  const join = (x, y) => g.block('operator_join', { STRING1: g.rep(x), STRING2: g.rep(y) });
  const len = x => g.block('operator_length', { STRING: g.rep(x) });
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
    const owner = b[id].parent;
    const chain = [...blocks, ...g.entries(id)];
    if (b[owner].next === id) g.body(owner, chain);
    else g.sub(owner, chain, Object.keys(b[owner].inputs).find(key => b[owner].inputs[key][1] === id));
  };
  const before = (id, blocks) => replace(id, [...blocks, id]);
  const guard = (id, test) => g.plug(id, 'CONDITION', [2, and(test, b[id].inputs.CONDITION[1])]);
  const good = () => eq(v('error'), s(''));
  const fail = message => call('fail %s', s(message));
  const result = (value, type) => [set('ev', value), set('evtype', s(type)), set('evK', s(''))];

  // Keep the serialized Boolean value numeric when a lazy iterable ends.
  replace('bdatase_21mw1jqy', [
    branch(eq(a('fn'), s('all')), [set('ev', n(1))], [set('ev', n(0))])
  ]);

  // Scratch equality folds case. Resolve a class with its exact name ahead
  // of the fast path for the lowercase complex builtin.
  before('bcontro_17jykfwpo8', [call('nameEq776 %s %s', tok(a('lo')), s('complex'))]);
  guard('bcontro_17jykfwpo8', eq(v('cs776ok'), n(1)));
  before('bcontro_17k57g44tj', [call('nameEq776 %s %s', a('fn'), s('complex'))]);
  guard('bcontro_17k57g44tj', eq(v('cs776ok'), n(1)));

  // Match the outer list using operator tokens, even when a string element
  // contains a closing delimiter.
  for (const id of ['bcontro_msbfwld99', 'bcontro_msffvfemz']) guard(id, eq(kind(v('pk')), s('O')));


  // Decode the whole Latin-1 range for a hexadecimal escape, including
  // control bytes. The character table is shared with chr().
  const hexDigit = name => and(eq(len(v(name)), n(1)), g.contains(s('0123456789abcdef'), v(name)));
  g.plug('bcontro_mx6gfpkep', 'CONDITION', [2, and(hexDigit('h1'), hexDigit('h2'))]);
  replace('bdatase_mx3to6t28', [set('ec', letter(add(v('hv'), n(1)), v('chr Latin-1')))]);
  replace('bdatase_mx5ftuixh', [fail('SyntaxError: truncated hexadecimal escape'), stop()]);

  // Bytes use two lowercase hexadecimal digits per byte. This keeps values
  // immutable and safe to embed inside MiniPy's packed container records.
  const bytes = '¤';
  const hex = '0123456789abcdef';
  const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(i + 32)).join('');
  const byteHex = value => join(letter(add(floor(div(value(), n(16))), n(1)), s(hex)),
    letter(add(mod(value(), n(16)), n(1)), s(hex)));
  const encoded = register('Encoded bytes');
  const position = register('Encoding text position');
  const codepoint = register('Encoding code point');
  const high = register('Encoding high surrogate');
  const emitByte = value => set(encoded, join(v(encoded), byteHex(value)));
  const continuation = (value, shift) => add(n(128), mod(floor(div(value, n(shift))), n(64)));
  const encode = 'encode text to bytes %s %s %s';
  const invalid = 'apply text encoding error policy %s';
  g.body(g.define(invalid, ['errors']), [
    branch(eq(a('errors'), s('replace')), [emitByte(() => n(63)), stop()]),
    branch(not(eq(a('errors'), s('ignore'))), [fail('UnicodeEncodeError: character cannot be encoded')])
  ]);
  g.body(g.define(encode, ['text', 'encoding', 'errors']), [
    branch(not(oneOf(() => a('encoding'), 'ascii', 'utf-8', 'utf8', 'utf_8')), [
      fail('LookupError: unknown encoding'), stop()
    ]),
    set(encoded, s('')), set(position, n(1)),
    until(or(gt(v(position), len(a('text'))), not(good())), [
      call('uOrd829 %s %s', letter(v(position), a('text')), s('S')), set(codepoint, v('ev')),
      branch(all(gt(v(codepoint), n(55295)), lt(v(codepoint), n(56320)), lt(v(position), len(a('text')))), [
        set(high, v(codepoint)),
        call('uOrd829 %s %s', letter(add(v(position), n(1)), a('text')), s('S')),
        branch(and(gt(v('ev'), n(56319)), lt(v('ev'), n(57344))), [
          set(codepoint, add(n(65536), add(mul(sub(v(high), n(55296)), n(1024)), sub(v('ev'), n(56320))))),
          g.change(position, 1)
        ])
      ]),
      branch(lt(v(codepoint), n(128)), [emitByte(() => v(codepoint))], [
        branch(or(eq(a('encoding'), s('ascii')), and(gt(v(codepoint), n(55295)), lt(v(codepoint), n(57344)))),
          [call(invalid, a('errors'))], [
            branch(lt(v(codepoint), n(2048)), [
              emitByte(() => add(n(192), floor(div(v(codepoint), n(64)))))
            ], [
              branch(lt(v(codepoint), n(65536)), [
                emitByte(() => add(n(224), floor(div(v(codepoint), n(4096)))))
              ], [
                emitByte(() => add(n(240), floor(div(v(codepoint), n(262144))))),
                emitByte(() => continuation(v(codepoint), 4096))
              ]),
              emitByte(() => continuation(v(codepoint), 64))
            ]),
            emitByte(() => continuation(v(codepoint), 1))
          ])
      ]),
      g.change(position, 1)
    ]),
    branch(good(), result(v(encoded), bytes))
  ]);

  const encodeArgs = 'string encode arguments %s %s';
  const encoding = register('Encoding name');
  const errors = register('Encoding error policy');
  g.body(g.define(encodeArgs, ['text', 'args']), [
    call('listlen %s', a('args')),
    branch(gt(v('ev'), n(2)), [fail('TypeError: encode() takes at most 2 arguments'), stop()]),
    set(encoding, s('utf-8')), set(errors, s('strict')),
    branch(eq(v('ev'), n(2)), [
      call('listitem %s %s', a('args'), n(2)),
      branch(not(eq(v('evtype'), s('S'))), [fail('TypeError: encode() argument 2 must be str'), stop()]),
      set(errors, v('ev'))
    ]),
    branch(gt(len(a('args')), n(0)), [
      call('listitem %s %s', a('args'), n(1)),
      branch(not(eq(v('evtype'), s('S'))), [fail('TypeError: encode() argument 1 must be str'), stop()]),
      set(encoding, v('ev'))
    ]),
    call(encode, a('text'), v(encoding), v(errors))
  ]);
  const encodeCall = 'string encode call %s %s %s';
  g.body(g.define(encodeCall, ['text', 'lo', 'hi']), [
    call('ex232args %s %s', a('lo'), a('hi')),
    branch(good(), [call(encodeArgs, a('text'), v('ev'))])
  ]);
  for (const id of ['bdataad_2fwwtrufs', 'v5:Interpreter:742']) {
    before(id, [
      branch(eq(tok(add(a('lo'), n(2))), s('encode')), [
        call(encodeCall, v('xa'), add(a('lo'), n(4)), sub(a('hi'), n(1))), stop()
      ])
    ]);
  }

  // Decode a hexadecimal pair with the existing base parser.
  const byteAt = 'byte at hexadecimal offset %s %s';
  const pair = (data, i, next) => join(letter(i, data()), letter(next, data()));
  g.body(g.define(byteAt, ['data', 'i']), [
    call('basenum %s %s', pair(() => a('data'), a('i'), add(a('i'), n(1))), n(16))
  ]);
  const collect = 'bytes as integer list %s';
  const index = register('Bytes offset'), collected = register('Bytes integer records');
  g.body(g.define(collect, ['data']), [
    set(index, n(1)), set(collected, s('')),
    g.repeat(div(len(a('data')), n(2)), [
      call(byteAt, a('data'), v(index)),
      set(collected, join(v(collected), join(join(v('lsep'), s('N')), v('ev')))),
      g.change(index, 2)
    ]),
    ...result(v(collected), 'L')
  ]);
  for (const id of ['bcontro_76xq976f4', 'bcontro_fnz0w8al']) {
    before(id, [branch(eq(v('evtype'), s(bytes)), [call(collect, v('ev'))])]);
  }
  after(g.proc('asIter830 %s %s %s'), [
    branch(eq(a('type'), s(bytes)), [
      call(collect, a('val')), call('asIter830 %s %s %s', v('ev'), s('L'), n(0)), stop()
    ])
  ]);
  const lengthBranch = b['bwr_oz5oy61ji'].inputs.SUBSTACK[1];
  before(lengthBranch, [branch(eq(v('evtype'), s(bytes)), [
    ...result(div(len(v('ev')), n(2)), 'N'), set('pending', n(1)), stop()
  ])]);
  after(g.proc('truth %s %s'), [
    branch(eq(a('vt'), s(bytes)), [
      branch(gt(len(a('vv')), n(0)), [set('truthv', n(1))], [set('truthv', n(0))]), stop()
    ])
  ]);

  const bytesRepr = 'represent bytes %s';
  const output = register('Bytes representation'), quote = register('Bytes representation quote');
  const hasSingle = register('Bytes contain single quote'), hasDouble = register('Bytes contain double quote');
  const raw = register('Byte printable character');
  const append = value => set(output, join(v(output), value));
  g.body(g.define(bytesRepr, ['data']), [
    set(index, n(1)), set(hasSingle, n(0)), set(hasDouble, n(0)),
    g.repeat(div(len(a('data')), n(2)), [
      branch(eq(pair(() => a('data'), v(index), add(v(index), n(1))), s('27')), [set(hasSingle, n(1))]),
      branch(eq(pair(() => a('data'), v(index), add(v(index), n(1))), s('22')), [set(hasDouble, n(1))]),
      g.change(index, 2)
    ]),
    set(quote, s("'")),
    branch(and(eq(v(hasSingle), n(1)), eq(v(hasDouble), n(0))), [set(quote, s('"'))]),
    set(output, join(s('b'), v(quote))), set(index, n(1)),
    g.repeat(div(len(a('data')), n(2)), [
      call(byteAt, a('data'), v(index)),
      branch(and(gt(v('ev'), n(31)), lt(v('ev'), n(127))), [
        set(raw, letter(sub(v('ev'), n(31)), s(ascii))),
        branch(or(eq(v(raw), v(quote)), eq(v(raw), s('\\'))), [append(s('\\'))]),
        append(v(raw))
      ], [
        branch(eq(v('ev'), n(9)), [append(s('\\t'))], [
          branch(eq(v('ev'), n(10)), [append(s('\\n'))], [
            branch(eq(v('ev'), n(13)), [append(s('\\r'))], [
              append(join(s('\\x'), pair(() => a('data'), v(index), add(v(index), n(1)))))
            ])
          ])
        ])
      ]),
      g.change(index, 2)
    ]),
    ...result(join(v(output), v(quote)), 'S')
  ]);
  for (const name of ['reprval %s %s', 'strval %s %s']) {
    after(g.proc(name), [
      branch(eq(a('vt'), s(bytes)), [call(bytesRepr, a('vv')), stop()])
    ]);
  }

  // Use the same conversion for explicit iter(), direct list/tuple
  // construction, and the sequence-consuming builtin paths.
  g.plug('bcontro_z81znlme', 'CONDITION', [2, or(
    eq(v('evtype'), s(bytes)), b['bcontro_z81znlme'].inputs.CONDITION[1]
  )]);
  before('bcontro_3j9hy32ty', [
    branch(and(eq(v('evtype'), s(bytes)), oneOf(() => a('fn'), 'list', 'tuple', 'sorted', 'set', 'frozenset',
      'sum', 'min', 'max')), [call(collect, v('ev'))])
  ]);
  // repr() must escape nonprintable Latin-1 characters that hexadecimal
  // string escapes can now introduce.
  const reprUnit = () => join(s('#'), v('rvc'));
  replace('bdatase_lv4fjslwl', [
    branch(any(lt(reprUnit(), s('# ')), and(gt(reprUnit(), s('#~')), lt(reprUnit(), s('#¡'))),
      eq(v('rvc'), letter(n(9), v('chr Latin-1')))), [
      call('uOrd829 %s %s', v('rvc'), s('S')),
      set('rvout', join(v('rvout'), join(s('\\x'), byteHex(() => v('ev')))))
    ], [set('rvout', join(v('rvout'), v('rvc')))])
  ]);

  return { removed: sweep(g.t) };
}};
