'use strict';
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round23-algorithms',
 apply(project){
  const g=new Graph(project,'round23-algorithms'), b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),lt=(l,r)=>g.op('lt',l,r),sub=(l,r)=>g.op('subtract',l,r),mul=(l,r)=>g.op('multiply',l,r),div=(l,r)=>g.op('divide',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const math=(key,value)=>g.block('operator_mathop',{NUM:g.rep(value)},{OPERATOR:[key,null]});
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null] });
  const call=(p,...args)=>g.call(p,...args);
  const mod=(x,y)=>g.op('mod',x,y);
  // Float floor quotients follow the Python-sign remainder, not floor(x/y):
  // division alone rounds near-integer ratios (e.g. 1/0.1) to the wrong side.
  for(const [id,flag,x,y] of [
    ['jgv5!x35WNCs)sJJ~z|0','fltv',()=>a('leftval'),()=>v('ev')],
    ...['bdatase_lskks48mt','bdatase_u8j83zqf5'].map(id=>[id,'tqflt',()=>v('tqdiv'),()=>v('tqv2')])
  ]){
   const parent=b[id].parent,tail=g.entries(id);
   const corrected=div(sub(x(),mod(x(),y())),y());
   const wrapper=g.branch(eq(v(flag),n(1)),[g.set('ev',g.block('operator_round',{NUM:g.rep(corrected)}))],[id]);
   if(b[parent].next===id)g.body(parent,[wrapper,...tail]);
   else g.sub(parent,[wrapper,...tail]);
  }
  // Floating exponent or negative integer exponent produces float even
  // when the represented result is an exact integer.
  const fp='bcontro_7ro1iweuh';
  g.plug(fp,'CONDITION',[2,or(b[fp].inputs.CONDITION[1],lt(v('pve'),n(0)))]);
  const cast='bcontro_3jx6seq8b';
  g.plug(cast,'CONDITION',[2,or(b[cast].inputs.CONDITION[1],and(eq(a('op'),s('**')),eq(v('fltv'),n(1))))]);

  // Reuse two-argument pow when the explicit modulus is None, with no
  // re-evaluation of the base or exponent expressions.
  const ordinary='arithmetic binary power %s %s',original='bcontro_khkuku79';
  g.body(g.define(ordinary,['a1v','a1t']),g.chain(b[original].inputs.SUBSTACK[1]));
  g.sub(original,[call(ordinary,a('a1v'),a('a1t')),stop()]);

  // The inverse implementation already has an exact big-integer
  // square-and-reduce loop. Share that loop instead of constructing a**b.
  const reduce='arithmetic modular ladder %s';
  const start='bdatase_v5wftfb7';
  g.body(g.define(reduce,['mod']),g.entries(start));
  g.body(start,[call(reduce,a('mod'))]);
  const pow3='arithmetic modular power %s %s %s %s %s %s';
  const integer=(x,t)=>or(eq(a(t),s('J')),or(eq(a(t),s('B')),and(eq(a(t),s('N')),not(or(g.contains(a(x),s('.')),g.contains(a(x),s('e')))))));
  const err=msg=>call('fail %s',s(msg));
  const exact=(name,limit)=>lt(math('abs',a(name)),n(limit));
  const loop=g.block('control_repeat_until',{CONDITION:[2,lt(v('modE827'),n(1))]});
  g.sub(loop,[
    g.branch(eq(mod(v('modE827'),n(2)),n(1)),[
      g.set('modR827',mod(mul(v('modR827'),v('modX827')),a('mod')))
    ]),
    g.set('modX827',mod(mul(v('modX827'),v('modX827')),a('mod'))),
    g.set('modE827',math('floor',div(v('modE827'),n(2))))
  ]);
  g.body(g.define(pow3,['base','bt','power','pt','mod','mt']),[
   g.branch(not(eq(v('error'),s(''))),[stop()]),
   g.branch(eq(a('mt'),s('Z')),[
     g.set('ev',a('power')),g.set('evtype',a('pt')),call(ordinary,a('base'),a('bt')),stop()
   ]),
   g.branch(not(and(integer('base','bt'),and(integer('power','pt'),integer('mod','mt')))),[
     err('TypeError: pow() 3rd argument not allowed unless all arguments are integers'),stop()
   ]),
   g.branch(eq(a('mod'),n(0)),[err('ValueError: pow() 3rd argument cannot be 0'),stop()]),
   g.branch(lt(a('power'),n(0)),[call('invPow827 %s %s %s',a('base'),a('power'),a('mod')),stop()]),
   g.set('modE827',a('power')),g.set('modX827',a('base')),
   // With |mod| < 2**26 all residue products are exactly representable.
   g.branch(and(exact('mod',67108864),and(exact('base',9007199254740992),exact('power',9007199254740992))),[
      g.set('modX827',mod(a('base'),a('mod'))),g.set('modR827',mod(n(1),a('mod'))),loop,
      g.set('ev',v('modR827')),g.set('evtype',s('N')),g.set('evK',s(''))
   ],[call(reduce,a('mod'))])
  ]);
  // Bind each argument in a procedure frame before evaluating the next:
  // nested powers must not overwrite the comma positions or operand values.
  const first='arithmetic power base %s %s %s %s';
  const second='arithmetic power exponent %s %s %s %s %s';
  const third='arithmetic power modulus %s %s %s %s %s %s';
  const evaluate=(lo,hi)=>call('evalCtx828 %s %s %s',lo,hi,n(0));
  const inc=x=>g.op('add',x,n(1)),dec=x=>sub(x,n(1));
  const onError=()=>g.branch(not(eq(v('error'),s(''))),[stop()]);
  g.body(g.define(third,['base','bt','power','pt','lo','hi']),[
   evaluate(a('lo'),a('hi')),onError(),
   call(pow3,a('base'),a('bt'),a('power'),a('pt'),v('ev'),v('evtype'))
  ]);
  g.body(g.define(second,['base','bt','lo','cut','hi']),[
   evaluate(a('lo'),dec(a('cut'))),onError(),
   call(third,a('base'),a('bt'),v('ev'),v('evtype'),inc(a('cut')),a('hi'))
  ]);
  g.body(g.define(first,['lo','cut1','cut2','hi']),[
   evaluate(a('lo'),dec(a('cut1'))),onError(),
   call(second,v('ev'),v('evtype'),inc(a('cut1')),a('cut2'),a('hi'))
  ]);
  g.sub('bcontro_n72fby4x0',[call(first,inc(inc(a('lo'))),v('pwc1'),v('pwc2'),dec(a('hi'))),...g.chain('bdatase_n7067iikm')]);
  return {floatQuotient:true,typedPower:true,modularLadder:true,removed:sweep(g.t)};
 }
};
