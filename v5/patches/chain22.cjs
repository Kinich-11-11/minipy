'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round22-numeric-double-comparison',
 apply(project){
  const g=new Graph(project,'round22-numeric-double-comparison'),b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),add=(l,r)=>g.op('add',l,r),sub=(l,r)=>g.op('subtract',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const call=(p,...args)=>g.call(p,...args);
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null] });
  const before=(old,cmds)=>{
   const p=b[old].parent, ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(slot,old);g.sub(p,ids,slot);}
  };
  const tok=i=>g.item('Tok',i);
  const first='NC first comparison operator',special='NC comparison left delimiter',opc='NC comparison opcode';
  for(const x of [first,special,opc])g.gen.addVar(g.t.name,x,0);
  before('bdatase_9owtam9j',[g.set(first,n(0))]);
  before('bdatach_ccpb8iy8',[g.branch(eq(v(first),n(0)),[g.set(first,v('NC scan'))])]);

  // Opcode mapping is deliberately restricted to supported existing
  // comparisons. "is not" in chains remains on the ordinary evaluator.
  const operator='numeric classify comparison operator %s';
  g.body(g.define(operator,['pos']),[
   g.set(special,sub(a('pos'),n(1))),g.set(opc,n(0)),
   ...[['<',23],['>',24],['<=',25],['>=',26],['==',27],['!=',28],['is',29],['in',30]].map(([name,code])=>
     g.branch(eq(tok(a('pos')),s(name)),[g.set(opc,n(code))])),
   g.branch(and(eq(v(opc),n(30)),eq(tok(sub(a('pos'),n(1))),s('not'))),[
    g.set(opc,n(31)),g.set(special,sub(a('pos'),n(2)))
   ]),
   g.branch(and(eq(v(opc),n(29)),eq(tok(add(a('pos'),n(1))),s('not'))),[
    g.set(opc,n(0))
   ]),
   g.branch(eq(v(opc),n(0)),[g.set('NC bad',n(1))])
  ]);
  const emit=(op,slot=n(0))=>call('numeric emit %s %s %s %s %s',typeof op==='number'?n(op):op,slot,n(0),n(0),n(0));
  const expr=(lo,hi)=>call('numeric expression %s %s',lo,hi);
  const stage4='numeric comparison chain RHS %s %s %s %s %s';
  const stage3='numeric comparison chain middle %s %s %s %s %s %s %s';
  const stage2='numeric comparison chain first %s %s %s %s %s';
  const stage1='numeric comparison chain compile %s %s %s %s';
  const id4=g.define(stage4,['right','hi','slot','op','jump']);
  const id3=g.define(stage3,['mid','midEnd','right','hi','slot','firstOp','secondOp']);
  const id2=g.define(stage2,['lo','hi','first','last','firstOp']);
  g.body(id4,[
   emit(4),emit(2,a('slot')),expr(a('right'),a('hi')),emit(a('op')),
   g.block('data_replaceitemoflist',{INDEX:g.rep(a('jump')),ITEM:g.rep(add(g.len('NC op'),n(1)))},g.gen.LISTF('NC d'))
  ]);
  g.body(id3,[
   expr(a('mid'),a('midEnd')),emit(5),emit(3,a('slot')),emit(a('firstOp')),
   emit(5),emit(14),
   call(stage4,a('right'),a('hi'),a('slot'),a('secondOp'),g.len('NC op'))
  ]);
  g.body(id2,[
   expr(a('lo'),v(special)),
   call(operator,a('last')),
   call('numeric new slot'),
   call(stage3,add(a('first'),n(1)),v(special),add(a('last'),n(1)),a('hi'),v('NC slot'),a('firstOp'),v(opc))
  ]);
  g.body(g.define(stage1,['lo','hi','first','last']),[
   call(operator,a('first')),
   call(stage2,a('lo'),a('hi'),a('first'),a('last'),v(opc))
  ]);
  before('bcontro_11awkdrlq',[
   g.branch(and(eq(v('NC prec'),n(3)),eq(v('NC compare count'),n(2))),[
    call(stage1,a('lo'),a('hi'),v(first),v('NC op pos')),stop()
   ])
  ]);
  const p=g.proc('numeric binary %s %s %s %s');
  g.body(p,[
   g.branch(and(eq(a('op'),s('in')),eq(tok(sub(a('pos'),n(1))),s('not'))),[
    expr(a('lo'),sub(a('pos'),n(2))),expr(add(a('pos'),n(1)),a('hi')),emit(31),stop()
   ]),
   ...g.entries(p)
  ]);
  return {shortCircuitDoubleComparison:true,numericNotIn:true,removed:sweep(g.t)};
 }
};
