'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round21',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round21');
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
    // Round 20 changed the scope lookup, dropping the encoding tail.
    // refGet already installs named keys in their resolved scope. Do not
    // rebind the caller's name in an unrelated callee frame.
    const pack = g.proc('packRef827 %s %s %s %s');
    g.body(pack, [...g.entries(pack),
      set('ev', v('rId826')),
      branch(and(eq(a('kind'), s('E')), eq(indexOf('Reference set ids', v('ev')), n(0))), [
        g.add('Reference set ids', v('ev'))
      ]),
      branch(eq(a('kind'), s('D')), [set('evtype', s('&'))], [set('evtype', s('!'))])
    ]);
    const token = i => row('Tok', n(i));
    const all = (...tests) => tests.reduce(and);
    const join = (x, y) => g.block('operator_join', {STRING1:g.rep(x),STRING2:g.rep(y)});
    const proceed = () => [branch(eq(v('error'), s('')), [g.change('pc',1)]),stop()];
    const entry = '}6g:x(FKyfldR0?eG{,d';
    // Lower a direct globals()["name"] write through the same frame
    // publication machinery as a global declaration. A user-defined
    // globals callable must keep its ordinary subscript semantics.
    g.body(entry, [
      branch(eq(v('head'),s('globals')), [
        branch(all(eq(token(2),s('(')),eq(token(3),s(')')),eq(token(4),s('[')),
          eq(row('Kind',n(5)),s('S')),eq(token(6),s(']')),eq(token(7),s('=')),gt(v('count'),n(7))), [
          call('lookup %s',s('globals')),
          branch(eq(v('found'),n(0)), [
            call('evalCtx828 %s %s %s',n(8),v('count'),n(0)),
            branch(eq(v('error'),s('')), [
              branch(gt(g.len('FrGen'),n(0)), [
                g.add('CellGlobal',join(join(row('FrGen',s('last')),s('|')),token(5))),
                g.add('GName',token(5))
              ]),
              call('assign %s %s %s',token(5),v('ev'),v('evtype'))
            ]), ...proceed()
          ])
        ])
      ]),
      // A statement call to print can target a Python callable, not
      // necessarily the builtin. Use the existing value dispatcher.
      branch(all(eq(v('head'),s('print')),eq(token(2),s('(')),eq(row('Tok',v('count')),s(')'))), [
        call('lookup %s',s('print')),
        branch(and(gt(v('found'),n(0)),not(eq(row('Types',v('found')),s('ƒ')))), [
          call('invoke callable value %s %s %s %s',row('Values',v('found')),row('Types',v('found')),n(3),sub(v('count'),n(1))),
          ...proceed()
        ])
      ]), ...g.entries(entry)
    ]);
    // An attribute does not have a BuiltinKey827 name slot. Preserve
    // the builtin value tag, so saving and restoring it stays callable.
    const attrKind = 'bdatase_4zb691yx9';
    g.body(attrKind, [
      branch(all(eq(v('cax2'),s('S')),eq(v('builtin827'),n(1)),eq(v('count'),n(5)),
          eq(row('Kind',n(5)),s('I')),eq(v('cax'),join(join(s('<built-in function '),token(5)),s('>')))),
        [set('cax2',s('ƒ'))]),
      ...g.entries(attrKind)
    ]);
    // Skip only the empty iterations of a divisibility-search loop:
    // while i*i <= x:
    //     if x % i == 0: <one nonempty suite line>
    //     i += 1
    // Leave both the terminating test and the full matching iteration
    // to ordinary dispatch, including break, return and while-else.
    const add=(x,y)=>g.op('add',x,y), mul=(x,y)=>g.op('multiply',x,y);
    const at=(name,k)=>row(name,add(v('pc'),n(k)));
    const kind=(i,x)=>eq(row('Kind',n(i)),s(x));
    const idx='Search induction', upper='Search bound', advance='skip inert divisor iterations %s %s';
    for (const z of [idx,upper]) g.gen.addVar('Interpreter',z,0);
    const guard=x=>branch(not(x),[stop()]);
    const match=(i,x)=>[call('nameEq776 %s %s',token(i),x),guard(eq(v('cs776ok'),n(1)))];
    const readInt=(key,reg)=>[
      call('lookup %s',a(key)),guard(gt(v('found'),n(0))),
      guard(eq(row('Types',v('found')),s('N'))),set(reg,row('Values',v('found'))),
      guard(and(gt(v(reg),n(0)),eq(g.op('mod',v(reg),n(1)),n(0))))
    ];
    const seek=g.block('control_repeat_until',{CONDITION:[2,
      or(gt(mul(v(idx),v(idx)),v(upper)),or(eq(g.op('mod',v(upper),v(idx)),n(0)),eq(v('stopreq'),n(1))))]});
    g.sub(seek,[g.change(idx,1)]);
    g.body(g.define(advance,['counter','bound']),[
      guard(not(eq(a('counter'),a('bound')))),
      guard(all(eq(at('Ends',0),add(v('pc'),n(4))),eq(at('Ends',1),add(v('pc'),n(3))),
        eq(at('Indents',1),at('Indents',3)),gt(at('Indents',2),at('Indents',1)))),
      call('tokenize program row %s',v('pc')),
      ...match(2,a('counter')),...match(4,a('counter')),
      call('tokenize program row %s',add(v('pc'),n(1))),
      guard(all(eq(g.len('Tok'),n(7)),eq(token(1),s('if')),kind(1,'I'),kind(2,'I'),kind(4,'I'),
        eq(token(3),s('%')),eq(token(5),s('==')),kind(6,'N'),eq(token(6),n(0)),eq(token(7),s(':')))),
      ...match(2,a('bound')),...match(4,a('counter')),
      call('tokenize program row %s',add(v('pc'),n(3))),
      guard(all(eq(g.len('Tok'),n(3)),kind(1,'I'),eq(token(2),s('+=')),kind(3,'N'))),
      ...match(1,a('counter')),...match(3,s('1')),
      ...readInt('bound',upper),...readInt('counter',idx),
      guard(not(gt(v(upper),n(1000000000000)))),
      guard(not(gt(mul(v(idx),v(idx)),v(upper)))),
      seek,
      branch(eq(v('stopreq'),n(0)),[call('assign %s %s %s',a('counter'),v(idx),s('N'))])
    ]);
    const conditional=g.proc('conditional %s');
    const runSeek='protect search tokens %s %s';
    g.body(g.define(runSeek,['counter','bound']),[
      call('egSave764'),call(advance,a('counter'),a('bound')),call('egRestore764')
    ]);
    g.body(conditional,[
      branch(all(eq(a('typ'),s('while')),eq(v('mode'),n(0)),eq(v('count'),n(7))),[
        branch(all(kind(2,'I'),eq(token(3),s('*')),kind(4,'I'),eq(token(5),s('<=')),kind(6,'I'),eq(token(7),s(':'))),
          [call(runSeek,token(2),token(6))])
      ]),...g.entries(conditional)
    ]);
    // Fuse square-and-multiply in the exact integer domain. Recognise
    // operators and def-use relationships rather than function names.
    const names=['bit','acc','base','modulus'];
    const reg=k=>'Binary reduction '+k;
    for (const key of names) {
      g.gen.addVar('Interpreter',reg(key),0);
      g.gen.addVar('Interpreter',reg(key+' key'),'');
    }
    const key=k=>v(reg(k+' key')), val=k=>v(reg(k));
    const line=(delta,len)=>[call('tokenize program row %s',add(v('pc'),n(delta))),guard(eq(g.len('Tok'),n(len)))];
    const variable=(i,k)=>[guard(kind(i,'I')),set(reg(k+' key'),token(i))];
    const check=(i,k)=>[guard(kind(i,'I')),...match(i,key(k))];
    const literal=(i,str)=>[guard(kind(i,'N')),...match(i,s(str))];
    const oper=(i,str)=>guard(and(kind(i,'O'),eq(token(i),s(str))));
    const unique=names.flatMap((k,i)=>names.slice(0,i).map(j=>guard(not(eq(key(k),key(j))))));
    const load=names.flatMap(k=>[
      call('lookup %s',key(k)),guard(gt(v('found'),n(0))),
      guard(eq(row('Types',v('found')),s('N'))),set(reg(k),row('Values',v('found'))),
      guard(all(gt(val(k),n(k==='bit'||k==='modulus'?0:-1)),not(gt(val(k),n(90000000))),
        eq(g.op('mod',val(k),n(1)),n(0))))
    ]);
    const halve=g.block('operator_mathop',{NUM:g.rep(g.op('divide',val('bit'),n(2)))},{OPERATOR:['floor',null]});
    const run=g.block('control_repeat_until',{CONDITION:[2,eq(val('bit'),n(0))]});
    const product=k=>g.op('mod',mul(val(k),val('base')),val('modulus'));
    g.sub(run,[
      branch(eq(g.op('mod',val('bit'),n(2)),n(1)),[set(reg('acc'),product('acc'))]),
      set(reg('base'),product('base')),set(reg('bit'),halve)
    ]);
    const reduce='guarded binary modular reduction %s';
    g.body(g.define(reduce,['bit']),[
      set(reg('bit key'),a('bit')),
      guard(all(eq(at('Ends',0),add(v('pc'),n(5))),eq(at('Ends',1),add(v('pc'),n(3))),
        eq(at('Indents',1),at('Indents',3)),eq(at('Indents',3),at('Indents',4)),gt(at('Indents',2),at('Indents',1)))),
      ...line(1,5),guard(kind(1,'I')),...match(1,s('if')),...check(2,'bit'),oper(3,'&'),...literal(4,'1'),oper(5,':'),
      ...line(2,7),...variable(1,'acc'),oper(2,'='),...check(3,'acc'),oper(4,'*'),...variable(5,'base'),oper(6,'%'),...variable(7,'modulus'),
      ...line(3,7),...check(1,'base'),oper(2,'='),...check(3,'base'),oper(4,'*'),...check(5,'base'),oper(6,'%'),...check(7,'modulus'),
      ...line(4,4),...check(1,'bit'),oper(2,'>>'),oper(3,'='),...literal(4,'1'),
      ...unique,...load,run,
      ...['acc','base','bit'].map(k=>call('assign %s %s %s',key(k),val(k),s('N')))
    ]);
    const protect='protect binary reduction tokens %s';
    g.body(g.define(protect,['bit']),[
      call('egSave764'),call(reduce,a('bit')),call('egRestore764')
    ]);
    g.body(conditional,[
      branch(all(eq(a('typ'),s('while')),eq(v('mode'),n(0)),eq(v('count'),n(3)),kind(2,'I'),eq(token(3),s(':'))),[
        branch(eq(at('Ends',0),add(v('pc'),n(5))),[call(protect,token(2))])
      ]),...g.entries(conditional)
    ]);
    // Serialized maps store escaped keys *and* values, and escaping
    // compounds in nested tuples. Give that internal representation
    // its own bounded budget, leaving strings and bytes unchanged.
    const limit='/8Ff5hQT|Bl!AXtbVOHy';
    const old=b[limit].inputs.CONDITION[1];
    g.plug(limit,'CONDITION',[2,and(old,or(not(eq(v('evtype'),s('D'))),
      gt(g.block('operator_length',{STRING:g.rep(v('ev'))}),n(131072))))]);
    const failure='V+~DRV_2n2G:Q6!L)!em';
    g.sub(limit,[branch(eq(v('evtype'),s('D')),
      [call('fail %s',s('LimitError: encoded dictionary exceeds 131072 chars'))],[failure])]);
    // A nonrecursive entry function can spend more of the RUN budget
    // than a nested call. Keep the outer/global watchdog unchanged;
    // recursive or stepped execution retains the original ceiling.
    const watchdog='bcontro_16dum1len';
    const baseBudget=b[watchdog].inputs.CONDITION[1];
    g.plug(watchdog,'CONDITION',[2,and(baseBudget,
      or(gt(v('csteps'),n(350000)),not(all(eq(g.len('FrGen'),n(1)),
        eq(v('mode'),n(0)),eq(v('speed'),n(1))))))]);
    return {removed: sweep(g.t)};
  }
};
