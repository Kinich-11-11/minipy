'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round23-syntax',
 apply(project){
  const g=new Graph(project,'round23-syntax'),b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),lt=(l,r)=>g.op('lt',l,r),add=(l,r)=>g.op('add',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const call=(p,...x)=>g.call(p,...x);
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const join=(l,r)=>g.block('operator_join',{STRING1:g.rep(l),STRING2:g.rep(r)});
  const length=x=>g.block('operator_length',{STRING:g.rep(x)});
  const before=(old,cmds)=>{
   const p=b[old].parent,ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const k=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(k,old);g.sub(p,ids,k);}
  };
  const until=(test,cmds)=>{const k=g.block('control_repeat_until',{CONDITION:[2,test]});g.sub(k,cmds);return k;};
  const sub=(x,y)=>g.op('subtract',x,y);
  const ch=(x,i)=>g.block('operator_letter_of',{STRING:g.rep(x),LETTER:g.rep(i)});
  const tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i);
  const match=(i,op)=>and(eq(kind(i()),s('O')),eq(tok(i()),s(op)));
  const noError=()=>eq(v('error'),s(''));
  const err=msg=>call('fail %s',s(msg));
  const all=(...xs)=>xs.reduce(and), any=(...xs)=>xs.reduce(or);
  const after=(id,cmds)=>g.body(id,[...cmds,...g.entries(id)]);
  const index='Syntax 23 index', depth='Syntax 23 depth';
  for(const x of [index,depth])g.gen.addVar(g.t.name,x,0);

  // Allow a single underscore before a digit, including after 0x/0b/0o.
  // The existing base parser still checks that each digit fits the radix.
  const separator=()=>g.branch(all(eq(ch(a('source'),v('ep')),s('_')),
   lt(v('ep'),length(a('source'))),g.contains(s('0123456789abcdef'),ch(a('source'),add(v('ep'),n(1))))),
   [g.change('ep',1)]);
  after('bdatach_5sjp13fv1',[separator()]);
  after('bdatach_5swg7kx4a',[separator()]);

  // Support a deliberately narrow type grammar only. Cache the original
  // tokens, not the normalized form: a builtin may be shadowed on a later
  // execution. Calls, user names, attributes, literals and malformed types
  // remain untouched for the interpreter to reject. No __annotations__.
  const anno='normalize typed assignment';
  const at=()=>v(index);
  const prev=()=>sub(at(),n(1));
  const recognized='Syntax 23 builtin';
  g.gen.addVar(g.t.name,recognized,0);
  const container=['list','tuple','set','dict','frozenset'];
  const allowed=[...container,'int','float','str','bool','complex','bytes','bytearray','object'];
  const shadowed=list=>gt(g.block('data_itemnumoflist',{ITEM:g.rep(tok(at()))},g.gen.LISTF(list)),n(0));
  const finishedType=()=>or(eq(kind(prev()),s('I')),match(prev,']'));
  g.body(g.define(anno),[
   g.set(index,n(3)),g.set(depth,n(0)),
   until(gt(at(),g.len('Tok')),[
    g.branch(eq(kind(at()),s('I')),[
     g.branch(not(any(eq(at(),n(3)),match(prev,'['),match(prev,','))),[stop()]),
     g.branch(any(...['Names','FnName','ClsName'].map(shadowed)),[stop()]),
     g.set(recognized,n(0)),
     ...allowed.map(name=>g.branch(eq(tok(at()),s(name)),[
      call('nameEq776 %s %s',tok(at()),s(name)),g.set(recognized,v('cs776ok'))
     ])),
     g.branch(eq(v(recognized),n(0)),[stop()])
    ],[
     g.branch(all(eq(v(depth),n(0)),match(at,'='),finishedType()),[
      g.repeat(sub(at(),n(2)),[g.del('Tok',n(2)),g.del('Kind',n(2))]),stop()
     ]),
     g.branch(all(match(at,'['),eq(kind(prev()),s('I')),any(...container.map(x=>eq(tok(prev()),s(x))))),
      [g.change(depth,1)],[
       g.branch(not(all(gt(v(depth),n(0)),finishedType(),or(match(at,']'),match(at,',')))),[stop()]),
       g.branch(match(at,']'),[g.change(depth,-1)])
      ])
    ]),g.change(index,1)
   ])
  ]);
  const typedRow=()=>g.branch(all(match(()=>n(2),':'),eq(kind(n(1)),s('I')),gt(g.len('Tok'),n(4)),
   not(g.contains(s('|else|try|finally|except|'),join(s('|'),join(tok(n(1)),s('|')))))),[call(anno)]);
  before('bcontro_c2morrxg',[typedRow()]);
  before('bcontro_ci8ti3c8',[typedRow()]);
  after('bcontro_d4ilzz13',[typedRow()]);

  // Debug fields retain the exact prefix, including spaces around '='.
  // Conversion and width/precision have been split by the usual formatter.
  before('bproced_2mjguo8k2',[
   g.set(index,length(v('fexpr'))),
   until(or(lt(at(),n(1)),not(g.contains(s(' \t'),ch(v('fexpr'),at())))),[g.change(index,-1)]),
   g.branch(eq(ch(v('fexpr'),at()),s('=')),[
    g.set('fo',join(v('fo'),v('fexpr'))),
    call('substr %s %s %s',v('fexpr'),n(1),sub(at(),n(1))),g.set('fexpr',v('ev')),
    g.branch(and(eq(v('fz9'),s('')),eq(v('fz2'),n(0))),[g.set('fz9',s('r'))])
   ])
  ]);

  // Validate the whole name list, then delete in order. A NameError after
  // earlier valid deletions must not roll back their effects.
  const multi='delete comma separated names';
  g.body(g.define(multi),[
   g.set(index,n(2)),
   until(gt(at(),v('count')),[
    g.branch(any(not(eq(kind(at()),s('I'))),
     and(lt(at(),v('count')),not(match(()=>add(at(),n(1)),',')))),[err('SyntaxError: del name'),stop()]),
    g.change(index,2)
   ]),
   g.set(index,n(2)),
   until(gt(at(),v('count')),[
    g.set('name',tok(at())),g.set('nameK',kind(at())),call('lookup %s',v('name')),
    g.branch(eq(v('found'),n(0)),[call('fail %s',join(s("NameError: name '"),join(v('name'),s("' is not defined")))),stop()]),
    ...['Names','Values','Types','Show'].map(x=>g.del(x,v('found'))),
    call('cellWrite763 %s %s %s',tok(at()),s(''),s('U')),g.change(index,2)
   ])
  ]);
  const del='d92642f965ab4961b100';
  g.sub(del,[g.branch(match(()=>n(3),','),[call(multi)],['2b1ecfcb32e644f7b1e8'])],'SUBSTACK2');

  // Sequence displays: let the normal evaluation stacks protect the caller,
  // materialize the iterable once, then splice its encoded entries verbatim.
  const spread='evaluate spread entry %s %s';
  const typeError=(prefix,suffix)=>[g.set('p6t',v('evtype')),g.set('p6v',v('ev')),call('tname'),
   call('fail %s',join(s(prefix),join(v('p6msg'),s(suffix))))];
  g.body(g.define(spread,['lo','hi']),[
   call('evalCtx828 %s %s %s',add(a('lo'),n(1)),a('hi'),n(0)),
   g.branch(noError(),[call('material830')]),
   g.branch(and(noError(),not(eq(v('evtype'),s('L')))),typeError('TypeError: Value after * must be an iterable, not ','')),
   g.set('evtype',s('Spread23'))
  ]);
  const wrap=(first,last,test,yes)=>{
   const parent=b[first].parent,tail=g.entries(last),chain=g.chain(first);
   assert.equal(b[parent].next,first);
   g.body(parent,[g.branch(test,yes,chain.slice(0,chain.indexOf(last)+1)),...tail]);
  };
  for(const [id,lo,hi] of [
   ['bproced_1041w1qtz',()=>v('lplo'),()=>v('lphi')],
   ['bproced_112671ysn',()=>v('lplo'),()=>a('hi')],
   ['bproced_1fbui07m',()=>a('lo'),()=>a('hi')]
  ])wrap(id,id,match(lo,'*'),[call(spread,lo(),hi())]);
  for(const [first,last,tuple] of [
   ['bcontro_1tlpwedd2','bdataad_10blpntl4',false],
   ['bcontro_1tr21pyz2','bdataad_119txam3y',false],
   ['bcontro_1t5myagq9','bdatase_3nfk2rqvf',true],
   ['bcontro_1te0hlvwg','bdatase_3p1xm6jc6',true]
  ])wrap(first,last,eq(v('evtype'),s('Spread23')),[tuple?g.set('tqenc',v('ev')):g.add('LOut',v('ev'))]);

  // Mapping display unpack. DOut already has a protected stack for evaluating
  // keys. Reuse it for **expr, preserving the native last-value-wins pass.
  const unpack=()=>match(()=>a('a'),'**');
  const setBranch='bcontro_9cjqdwnz7';
  g.plug(setBranch,'CONDITION',[2,and(b[setBranch].inputs.CONDITION[1],not(match(()=>add(a('lo'),n(1)),'**')))]);
  const badPair='bcontro_463h6wfj3';
  g.plug(badPair,'CONDITION',[2,and(b[badPair].inputs.CONDITION[1],not(unpack()))]);
  wrap('bproced_467eg1p9z','bproced_467eg1p9z',unpack(),[call('evalCtx828 %s %s %s',add(a('a'),n(1)),a('b'),n(0))]);
  before('bdatase_46j6mxqef',[g.branch(unpack(),[
   g.del('VStack',s('last')),
   g.branch(eq(v('evtype'),s('D')),[g.add('DOut',v('ev'))],typeError("TypeError: '","' object is not a mapping")),stop()
  ])]);
  return {removed:sweep(g.t)};
 }
};
