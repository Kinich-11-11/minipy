'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round22-guarded-numeric-round',
 apply(project){
  const g=new Graph(project,'round22-guarded-numeric-round'), b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),lt=(l,r)=>g.op('lt',l,r),add=(l,r)=>g.op('add',l,r),sub=(l,r)=>g.op('subtract',l,r),mul=(l,r)=>g.op('multiply',l,r),div=(l,r)=>g.op('divide',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const math=(key,value)=>g.block('operator_mathop',{NUM:g.rep(value)},{OPERATOR:[key,null]});
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null] });
  const call=(p,...args)=>g.call(p,...args);
  const fail=cond=>g.branch(cond,[g.set('NV bad',n(1)),stop()]);
  const intType=t=>or(eq(t(),s('N')),eq(t(),s('B')));
  const scalar=t=>or(intType(t),eq(t(),s('F')));
  const before=(old,cmds)=>{
   const p=b[old].parent, ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(slot,old);g.sub(p,ids,slot);}
  };
  const power='N22 round scaling',scaled='N22 round scaled input',step='N22 round scale iteration',
    rounded='N22 round value',kind='N22 round type',low='N22 round floor',gap='N22 round gap from tie';
  for(const x of [power,scaled,step,rounded,kind,low,gap])g.gen.addVar(g.t.name,x,0);
  const round='numeric round dividend %s %s %s %s';
  const max=n(1125899906842624);
  g.body(g.define(round,['x','type','d','has digits']),[
   fail(not(scalar(()=>a('type')))),
   fail(gt(math('abs',a('x')),n(1125899906842624))),
   fail(gt(math('abs',a('d')),n(12))),
   g.set(kind,s('N')),
   g.branch(and(eq(a('has digits'),n(1)),eq(a('type'),s('F'))),[g.set(kind,s('F'))]),
   g.branch(and(intType(()=>a('type')),not(lt(a('d'),n(0)))),[
    g.add('NV value',a('x')),g.add('NV type',s('N')),stop()
   ]),
   g.set(power,n(1)),
   g.repeat(math('abs',a('d')),[g.set(power,mul(v(power),n(10)))]),
   g.branch(lt(a('d'),n(0)),[g.set(scaled,div(a('x'),v(power)))],[g.set(scaled,mul(a('x'),v(power)))]),
   fail(gt(math('abs',v(scaled)),n(1125899906842624))),
   g.set(low,math('floor',v(scaled))),
   g.set(gap,sub(sub(v(scaled),v(low)),n(0.5))),
   // Decimal rescaling can cross a binary halfway point. Delegate such
   // cases to the interpreter's existing decimal-aware round, not a guess.
   g.branch(not(eq(a('d'),n(0))),[
    fail(not(gt(math('abs',v(gap)),mul(add(n(1),math('abs',v(scaled))),n(1e-14)))))
   ]),
   g.set(rounded,v(low)),
   g.branch(or(gt(v(gap),n(0)),and(eq(v(gap),n(0)),not(eq(g.op('mod',v(low),n(2)),n(0))))),[
    g.change(rounded,1)
   ]),
   g.branch(lt(a('d'),n(0)),[g.set(rounded,mul(v(rounded),v(power)))],[g.set(rounded,div(v(rounded),v(power)))]),
   fail(gt(math('abs',v(rounded)),n(1125899906842624))),
   // Preserve the regular interpreter's sign handling for floating zero.
   fail(and(eq(v(kind),s('F')),eq(v(rounded),n(0)))),
   g.add('NV value',v(rounded)),g.add('NV type',v(kind))
  ]);
  const dispatch='numeric round arguments %s';
  g.body(g.define(dispatch,['argc']),[
   g.branch(eq(a('argc'),n(1)),[
    call('numeric pop'),
    call(round,v('NV val'),v('NV typ'),n(0),n(0)),stop()
   ]),
   g.branch(eq(a('argc'),n(2)),[
    call('numeric pop two'),
    fail(not(intType(()=>v('NV rtype')))),
    call(round,v('NV lhs'),v('NV ltype'),v('NV rhs'),n(1)),stop()
   ]),
   g.set('NV bad',n(1))
  ]);
  before('bcontro_2w2uurcv7',[
   g.branch(eq(a('name'),s('round')),[call(dispatch,a('argc')),stop()])
  ]);
  const guard='bcontro_3grjijace';
  g.plug(guard,'CONDITION',[2,and(b[guard].inputs.CONDITION[1],not(eq(a('name'),s('round'))))]);
  return {numericRound:true,removed:sweep(g.t)};
 }
};
