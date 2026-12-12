'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round22-numeric-comparisons',
 apply(project){
  const g=new Graph(project,'round22-numeric-comparisons'), b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),lt=(l,r)=>g.op('lt',l,r),add=(l,r)=>g.op('add',l,r),sub=(l,r)=>g.op('subtract',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const seqType=(t,range=false)=>range?or(or(eq(t(),s('L')),eq(t(),s('T'))),eq(t(),s('R'))):or(eq(t(),s('L')),eq(t(),s('T')));
  const scalar=t=>or(or(eq(t(),s('N')),eq(t(),s('F'))),eq(t(),s('B')));
  const call=(p,...x)=>g.call(p,...x);
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const before=(old,cmds)=>{
   const p=b[old].parent, ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(slot,old);g.sub(p,ids,slot);}
  };
  const extendGuard=(id,fn)=>g.plug(id,'CONDITION',[2,fn(b[id].inputs.CONDITION[1])]);
  const active=()=>v('NV test');
  const bool=()=>[g.add('NV value',active()),g.add('NV type',s('B')),stop()];

  // Text ordering is the same as the regular interpreter, not Scratch's
  // default case-insensitive scalar comparisons.
  const cmp='numeric evaluate text comparison %s';
  g.body(g.define(cmp,['op']),[
   call('compareText %s %s',v('NV lhs'),v('NV rhs')),
   g.set('NV test',n(0)),
   g.branch(or(and(eq(a('op'),n(23)),lt(v('cmp'),n(0))),
     or(and(eq(a('op'),n(24)),gt(v('cmp'),n(0))),
       or(and(eq(a('op'),n(25)),not(gt(v('cmp'),n(0)))),
         or(and(eq(a('op'),n(26)),not(lt(v('cmp'),n(0)))),
           or(and(eq(a('op'),n(27)),eq(v('cmp'),n(0))),
             and(eq(a('op'),n(28)),not(eq(v('cmp'),n(0))))))))),[
    g.set('NV test',n(1))
   ])
  ]);
  before('bcontro_341ojr14b',[
   g.branch(and(and(gt(a('op'),n(22)),lt(a('op'),n(29))),
     and(eq(v('NV ltype'),s('S')),eq(v('NV rtype'),s('S')))),[
    call(cmp,a('op')),...bool()
   ])
  ]);

  // Existing list/tuple membership handles numeric and None values. The
  // missing string path uses the same comparison as text equality.
  const until=(cond,cmds)=>{const k=g.block('control_repeat_until',{CONDITION:[2,cond]});g.sub(k,cmds);return k;};
  const ht=()=>g.item('NV heap type',add(g.item('NV heap start',v('NV rhs')),v('NV i')));
  const hv=()=>g.item('NV heap value',add(g.item('NV heap start',v('NV rhs')),v('NV i')));
  before('bcontro_32jct68oy',[
   g.branch(and(or(eq(a('op'),n(30)),eq(a('op'),n(31))),
     and(eq(v('NV ltype'),s('S')),seqType(()=>v('NV rtype')))),[
    g.set('NV i',n(0)),g.set('NV test',n(0)),
    until(or(not(lt(v('NV i'),g.item('NV heap size',v('NV rhs')))),eq(active(),n(1))),[
     g.branch(eq(ht(),s('S')),[
      call('compareText %s %s',v('NV lhs'),hv()),
      g.branch(eq(v('cmp'),n(0)),[g.set('NV test',n(1))])
     ]),
     g.change('NV i',1)
    ]),
    g.branch(eq(a('op'),n(31)),[g.set('NV test',sub(n(1),active()))]),
    ...bool()
   ])
  ]);

  // min/max for one numerical sequence. Empty, keyword, user-resolved,
  // nonnumeric, and unsupported iterable cases stay on normal semantics.
  const extremum='numeric reduce minmax %s %s %s';
  const pos='N22 extremum position',best='N22 extremum value',typ='N22 extremum type';
  for(const x of [pos,best,typ])g.gen.addVar(g.t.name,x,0);
  g.body(g.define(extremum,['name','heap','type']),[
   g.branch(not(and(seqType(()=>a('type'),true),gt(g.item('NV heap size',a('heap')),n(0)))),[g.set('NV bad',n(1)),stop()]),
   g.set(pos,n(0)),
   until(or(not(lt(v(pos),g.item('NV heap size',a('heap')))),eq(v('NV bad'),n(1))),[
    call('numeric get index %s %s %s %s',a('heap'),a('type'),v(pos),s('N')),
    g.branch(not(scalar(()=>v('NV typ'))),[g.set('NV bad',n(1)),stop()]),
    g.branch(or(eq(v(pos),n(0)),or(and(eq(a('name'),s('min')),lt(v('NV val'),v(best))),
        and(eq(a('name'),s('max')),gt(v('NV val'),v(best))))),[
     g.set(best,v('NV val')),g.set(typ,v('NV typ'))
    ]),
    g.change(pos,1)
   ]),
   g.branch(eq(v('NV bad'),n(0)),[g.add('NV value',v(best)),g.add('NV type',v(typ))])
  ]);
  const minmax=()=>or(eq(a('name'),s('min')),eq(a('name'),s('max')));
  // Existing invoke resolution first checks for local/global shadowing.
  extendGuard('bcontro_3grjijace',old=>and(old,not(minmax())));
  before('bcontro_2wola505l',[g.branch(minmax(),[
   call(extremum,a('name'),v('NV val'),v('NV typ')),stop()
  ])]);
  return {numericTextComparison:true,numericExtrema:true,removed:sweep(g.t)};
 }
};
