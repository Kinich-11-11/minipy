'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round3',apply(p){
 const g=new Graph(p,'report-repairs-round3'),b=g.b;
 const v=n=>g.v(n),a=n=>g.arg(n),n=x=>g.num(x),s=x=>g.text(x),
  eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),lt=(x,y)=>g.op('lt',x,y),
  and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),
  or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),
  not=x=>g.block('operator_not',{OPERAND:[2,x]}),
  add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),
  join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)}),
  itemnum=(k,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(k)),
  stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),
  push=x=>g.add('VStack',x),pop=k=>[g.set(k,g.item('VStack',g.len('VStack'))),g.del('VStack',s('last'))],
  tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i);
 const repl=(k,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(k));
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]), after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 // Static methods use the existing class-dispatch path but inject no
 // implicit first parameter. Record the distinction at registration.
 after('bcontro_1aut568gt',[g.branch(eq(tok(n(2)),s('staticmethod')),[g.set('dec827',s('static'))])]);
 after('bcontro_1brv410z2',[g.branch(eq(v('dec827'),s('static')),[
   g.add('ClassStart827',add(v('pc'),n(1))),g.add('ClassParam827',s('')),
 ])]);
 g.plug('bcontro_1gkr4ckxq','CONDITION',[2,and(gt(v('cls827'),n(0)),not(eq(g.item('ClassParam827',v('cls827')),s(''))))]);
 const staticRow=()=>itemnum('ClassStart827',add(v('pc'),n(1)));
 g.plug('bcontro_4xm35cd12','CONDITION',[2,and(b['bcontro_4xm35cd12'].inputs.CONDITION[1],not(and(gt(staticRow(),n(0)),eq(g.item('ClassParam827',staticRow()),s('')))))]);
 // Class objects passed as values (including the cls parameter) retain
 // static/class method dispatch instead of falling through to instance calls.
 before('bcontro_bh8vqy8w1',[
   g.branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('.')),and(eq(tok(add(a('lo'),n(3))),s('(')),eq(tok(a('hi')),s(')'))))),[
     g.call('lookup %s',tok(a('lo'))),
     g.branch(and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('C'))),[
       push(g.item('Values',v('found'))),
       g.call('classRow827 %s %s',g.item('Values',v('found')),tok(add(a('lo'),n(2)))),
       g.branch(gt(v('cls827'),n(0)),[
         g.call('invokeClass827 %s %s %s %s',g.item('VStack',g.len('VStack')),tok(add(a('lo'),n(2))),add(a('lo'),n(4)),sub(a('hi'),n(1))),
         g.del('VStack',s('last')),g.change('fnlimit',-1),stop(),
       ]),g.del('VStack',s('last')),
     ]),
   ]),
 ]);
 // A custom iterator can return a real generator or native iterator.
 // Preserve the returned value's type rather than assuming __next__ is
 // always an instance method. Escape nested yielded data exactly once.
 g.plug('bdatase_qzgg5yc1q','VALUE',g.rep(v('evtype')));
 g.plug('bcontro_qzmglws24','CONDITION',[2,not(eq(v('oiIter'),n(0)))]);
 replace('bproced_qycgjjr1s',[g.call('nextPull785 %s %s',v('oiObj'),v('oiIter'))]);
 for(const id of ['bdatase_qyhnale8k','bdatase_qyvqo1irt']){
   before(id,[g.call('lesc %s',v('ev'))]);
 }
 // Comprehension bindings are transient and may refer to different
 // objects on each iteration. A named iterator reference must not
 // accidentally follow the next value of the comprehension variable.
 g.gen.addVar('Interpreter','iterator comp scan',0);
 before('bproced_1yvvxmep',[
   g.set('iterator comp scan',g.len('CompVar827')),
   g.block('control_repeat_until',{CONDITION:[2,lt(v('iterator comp scan'),n(1))],SUBSTACK:[2,null]}),
 ]);
 const scan=b['bproced_1yvvxmep'].parent;
 g.sub(scan,[
   g.branch(and(eq(g.item('CompVar827',v('iterator comp scan')),a('name')),eq(g.item('CompScope827',v('iterator comp scan')),g.item('CompFrame827',g.len('CompFrame827')))),[
     g.call('refGet826 %s %s %s',s(''),a('data'),g.len('FrGen')),
     g.add('IterId827',add(g.len('ItSrc'),n(1))),g.add('IterRef827',v('rId826')),g.add('IterKind827',a('kind')),g.add('IterDead827',n(0)),
     g.call('listlen %s',a('data')),g.add('IterSize827',v('ev')),g.set('ev',a('data')),g.set('evtype',a('kind')),stop(),
   ]),
   g.change('iterator comp scan',-1),
 ]);
 // A named child inserted in a container becomes an exported reference,
 // so subsequent reads by that original name observe the same mutations.
 after('bproced_1sdhc0qws',[g.branch(not(eq(v('packName827'),s(''))),[
   push(v('rId826')),g.call('bindRef827 %s %s',v('packName827'),v('rId826')),...pop('rId826'),
 ])]);
 // Internal path temporaries are reused on every assignment; their
 // names must never identify a Python child object.
 before('bproced_1sdhc0qws',[g.branch(or(eq(v('packName827'),s('__pv')),eq(v('packName827'),s('__pw'))),[g.set('packName827',s(''))])]);
 // Attributes containing mutable values should read through their
 // existing reference after a child alias modifies the object.
 after('bdatase_1vmcru18x',[g.set('ev',g.item('RefData826',v('valueRef827')))]);
 after('bcontro_1usnhoj06',[g.branch(and(and(gt(v('valueRef827'),n(0)),or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D')))),and(eq(v('count'),n(5)),and(eq(tok(n(4)),s('.')),eq(kind(n(5)),s('I'))))),[
   g.call('bindRef827 %s %s',v('name'),v('valueRef827')),
 ])]);
 // Rebinding an attribute is not mutation of the old referent.
 before('bdatare_4zy8kaiot',[
   g.set('attrIdx827',itemnum('AttrSlot827',v('cX'))),
   g.branch(gt(v('attrIdx827'),n(0)),[g.del('AttrSlot827',v('attrIdx827')),g.del('AttrRef827',v('attrIdx827'))]),
 ]);
 // A suspended generator must preserve local bindings even if their
 // textual name already occupied a caller/global variable row. The old
 // snapshot saved only newly appended rows after FrRBase.
 for(const x of ['generator saved extra','generator saved scan','generator bound scan','generator slot found','generator param scan','generator saved fn'])g.gen.addVar('Interpreter',x,0);
 before('bdatase_v56p7p7sp',[
   g.set('generator saved extra',n(0)),g.set('generator saved scan',n(1)),
   g.set('generator saved fn',g.item('FnStack',g.len('FnStack'))),
   g.repeat(v('ghb'),[
     g.set('generator slot found',n(0)),
     g.set('generator bound scan',add(sub(g.len('FrBnd'),g.item('FrBndC',g.len('FrBndC'))),n(1))),
     g.repeat(g.item('FrBndC',g.len('FrBndC')),[
       g.call('nameEq776 %s %s',g.item('FrBnd',v('generator bound scan')),g.item('Names',v('generator saved scan'))),
       g.branch(eq(v('cs776ok'),n(1)),[g.set('generator slot found',n(1))]),
       g.change('generator bound scan',1),
     ]),
     g.set('generator param scan',g.item('FnPO',v('generator saved fn'))),
     g.repeat(g.item('FnPN',v('generator saved fn')),[
       g.call('nameEq776 %s %s',g.item('FnPar',v('generator param scan')),g.item('Names',v('generator saved scan'))),
       g.branch(eq(v('cs776ok'),n(1)),[g.set('generator slot found',n(1))]),
       g.change('generator param scan',1),
     ]),
     g.call('nameEq776 %s %s',g.item('Names',v('generator saved scan')),s('self')),
     g.branch(and(eq(v('cs776ok'),n(1)),g.contains(g.item('FnName',v('generator saved fn')),s('.'))),[g.set('generator slot found',n(1))]),
     g.branch(eq(v('generator slot found'),n(1)),[
       g.add('GHLocN',g.item('Names',v('generator saved scan'))),
       g.add('GHLocV',g.item('Values',v('generator saved scan'))),
       g.add('GHLocT',g.item('Types',v('generator saved scan'))),
       g.add('GHLocS',g.item('Show',v('generator saved scan'))),
       g.change('generator saved extra',1),
     ]),g.change('generator saved scan',1),
   ]),
 ]);
 after('bdatase_v56p7p7sp',[g.set('ghc',add(v('ghc'),v('generator saved extra')))]);
 // Store mutable subscript values as reference elements, not as embedded
 // copies. Reading the element later can now resolve the same child.
 before('bproced_1f7uomqgw',[g.set('valueRef827',n(0))]);
 g.gen.addVar('Interpreter','indexed stored kind','');
 g.gen.addVar('Interpreter','indexed stored value','');
 before('bdatase_1gnqxx2xn',[
   g.set('indexed stored kind',v('isValT')),g.set('indexed stored value',v('isVesc')),
   g.branch(and(eq(v('p8mut'),n(0)),or(eq(v('isValT'),s('L')),eq(v('isValT'),s('D')))),[
     g.branch(gt(v('valueRef827'),n(0)),[
       g.set('indexed stored value',v('valueRef827')),
       g.branch(eq(v('isValT'),s('D')),[g.set('indexed stored kind',s('&'))],[g.set('indexed stored kind',s('!'))]),
     ],[
       g.call('packRef827 %s %s %s %s',add(v('isSp'),n(2)),a('hi'),v('isVal'),v('isValT')),
       g.set('indexed stored kind',v('evtype')),g.set('indexed stored value',v('ev')),
     ]),
   ]),
 ]);
 g.plug('bdatase_1gnqxx2xn','VALUE',g.rep(join(join(join(v('isNew'),v('lsep')),v('indexed stored kind')),v('indexed stored value'))));
 // The old path-alias mechanism must not create a binding to itself.
 // cur = cur[1] advances a reference; it does not replace cur[1] with cur.
 before('bcontro_icbi3pd5y',[g.call('nameEq776 %s %s',v('name'),tok(n(3)))]);
 g.plug('bcontro_icbi3pd5y','CONDITION',[2,and(eq(v('cs776ok'),n(0)),b['bcontro_icbi3pd5y'].inputs.CONDITION[1])]);
 g.plug('bcontro_tx5csp2yc','CONDITION',[2,and(not(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D')))),b['bcontro_tx5csp2yc'].inputs.CONDITION[1])]);
 // Scratch's native equality is case-insensitive: a user class named
 // Range is not the Python built-in range.
 before('bcontro_dpvl8eor9',[g.call('nameEq776 %s %s',tok(a('lo')),s('range'))]);
 g.plug('bcontro_dpvl8eor9','CONDITION',[2,and(eq(v('cs776ok'),n(1)),b['bcontro_dpvl8eor9'].inputs.CONDITION[1])]);
 return {removed:sweep(g.t)};
}};
