'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round22-numeric-control',
 apply(project){
  const g=new Graph(project,'round22-numeric-control'),b=g.b;
  const n=x=>g.num(x), s=x=>g.text(x), v=x=>g.v(x), a=x=>g.arg(x);
  const call=(name,...args)=>g.call(name,...args);
  const op=(op,l,r)=>g.op(op,l,r), eq=(l,r)=>op('equals',l,r), gt=(l,r)=>op('gt',l,r), div=(l,r)=>op('divide',l,r), sub=(l,r)=>op('subtract',l,r), add=(l,r)=>op('add',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const math=(m,x)=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:[m,null]});
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const repl=(l,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(l));
  const before=(old,cmds)=>{
   const p=b[old].parent, ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(slot,old);g.sub(p,ids,slot);}
  };
  const emit=(code,first=0)=>call('numeric emit %s %s %s %s %s',n(code),typeof first==='number'?n(first):first,n(0),n(0),n(0));
  const loopHeads='NC continue target stack';
  g.gen.addList(g.t.name,loopHeads,[]);
  before('bdatade_1hhaf3jwg',[g.clear(loopHeads)]);
  const body=g.proc('numeric loop body %s %s %s');
  const oldBody=g.entries(body);
  g.body(body,[g.add(loopHeads,a('head')),...oldBody,g.del(loopHeads,s('last'))]);
  before('bcontro_1ejvlxwa2',[
   g.branch(and(eq(g.len('Tok'),n(1)),eq(g.item('Tok',n(1)),s('continue'))),[
    call('nameEq776 %s %s',g.item('Tok',n(1)),s('continue')),
    g.branch(eq(v('cs776ok'),n(1)),[
     g.branch(gt(g.len(loopHeads),n(0)),[emit(13,g.item(loopHeads,s('last')))],[
      g.set('NC bad',n(1))
     ]),stop()
    ])
   ])
  ]);
  // Preserve operand values and Python's lazy evaluation: the conditional
  // jump consumes the duplicate, leaving the original on the taken path.
  const finish='numeric compile lazy RHS %s %s %s';
  g.body(g.define(finish,['lo','hi','jump']),[
   emit(4),
   call('numeric expression %s %s',a('lo'),a('hi')),
   repl('NC d',a('jump'),add(g.len('NC op'),n(1)))
  ]);
  // Multiple comparisons separated by a lazy Boolean operator are not
  // a chained comparison. Each recursively compiled operand still
  // checks the original chain guard.
  g.plug('bcontro_11awkdrlq','CONDITION',[2,or(
    and(gt(v('NC compare count'),n(1)),gt(v('NC prec'),n(2))),
    and(eq(g.item('Tok',a('lo')),s('not')),gt(v('NC op pos'),n(0)))
  )]);
  const binary=g.proc('numeric binary %s %s %s %s');
  const oldBinary=g.entries(binary);
  g.body(binary,[
   g.branch(or(eq(a('op'),s('and')),eq(a('op'),s('or'))),[
    call('numeric expression %s %s',a('lo'),sub(a('pos'),n(1))),
    emit(5),
    g.branch(eq(a('op'),s('or')),[emit(32)]),
    emit(14),
    call(finish,add(a('pos'),n(1)),a('hi'),g.len('NC op')),
    stop()
   ]),
   ...oldBinary
  ]);
  // Floor division uses the same precedence as multiplication, with a
  // conservative integer-only domain to avoid floating boundary artifacts.
  const p='bcontro_c7beiwx4',oldCond=b[p].inputs.CONDITION[1];
  g.plug(p,'CONDITION',[2,or(oldCond,eq(v('NC token'),s('//')))]);
  before('bcontro_kxox96jx',[g.branch(eq(a('op'),s('//')),[emit(70),stop()])]);
  const floorOp='numeric checked floor division';
  const intType=k=>or(eq(v(k),s('N')),eq(v(k),s('B')));
  const small=k=>not(gt(math('abs',v(k)),n(2147483647)));
  g.body(g.define(floorOp,[]),[
   call('numeric pop two'),
   g.branch(and(and(intType('NV ltype'),intType('NV rtype')),
    and(and(small('NV lhs'),small('NV rhs')),not(eq(v('NV rhs'),n(0))))),[
    g.add('NV value',math('floor',div(v('NV lhs'),v('NV rhs')))),g.add('NV type',s('N'))
   ],[g.set('NV bad',n(1))])
  ]);
  const dispatch='bcontro_48e2ynkvb',pred=b[dispatch].parent,slot=Object.keys(b[pred].inputs).find(k=>b[pred].inputs[k][1]===dispatch);
  // Keep all existing nested dispatch branches and their siblings.
  const tails=g.entries(dispatch);
  const wrap=g.branch(eq(v('NV opcode'),n(70)),[call(floorOp)],[dispatch]);
  if(b[pred].next===dispatch){
   g.body(pred,[wrap,...tails]);
  }else{
   assert(slot);g.sub(pred,[wrap,...tails],slot);
  }

  return {shortCircuit:true,continue:true,floorDivision:true,removed:sweep(g.t)};
 }
};
