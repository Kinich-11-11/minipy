'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');

module.exports={
 id:'round22-numeric-list-writeback',
 apply(project){
  const g=new Graph(project,'round22-numeric-list-writeback'),b=g.b;
  const n=x=>g.num(x), s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const call=(p,...x)=>g.call(p,...x);
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const before=(old,cmds)=>{
   const p=b[old].parent, ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(slot,old);g.sub(p,ids,slot);}
  };

  // Keep raw imported values read-only unless the direct argument is known
  // to be backed by a MiniPy reference. Object transactions use their
  // original immutable parameter rule.
  const param='bproced_2dcq49y1p';
  const slots=JSON.parse(b[param].mutation.argumentids);
  const inputLock=g.op('add',n(0),gt(v('NV obj id'),n(0)));
  g.plug(param,slots[2],g.rep(inputLock));

  // If serialized values cannot be disambiguated by identity, remain on
  // the interpreter path for an ordinary call. Duplicate explicit reference
  // IDs still map to the single heap destination via the original import.
  const ordinaryCheck='numeric check writeback import %s %s %s %s';
  g.body(g.define(ordinaryCheck,['value','type','lock','ref']),[
   g.branch(eq(v('NV obj id'),n(0)),[
    g.set('NV alias scan',n(1)),
    g.repeat(g.len('NV raw imported'),[
     g.branch(and(and(eq(g.item('NV raw imported type',v('NV alias scan')),a('type')),
       eq(g.item('NV raw imported',v('NV alias scan')),a('value'))),
       or(eq(a('lock'),n(0)),eq(g.item('NV heap locked',g.item('NV raw imported heap',v('NV alias scan'))),n(0)))),[
      // Two distinct explicit reference IDs can contain equal values. A raw
      // row lacks that proof and would obscure mutation aliases.
      g.branch(or(eq(a('ref'),n(0)),eq(g.block('data_itemnumoflist',
       {ITEM:g.rep(g.item('NV raw imported heap',v('NV alias scan')))},g.gen.LISTF('NV ref heap')),n(0))),[
       g.set('NV bad',n(1)),stop()
      ])
     ]),
     g.change('NV alias scan',1)
    ])
   ])
  ]);
  before('bcontro_266arm8h0',[
   call(ordinaryCheck,a('value'),a('type'),a('lock'),a('ref')),
   g.branch(eq(v('NV bad'),n(1)),[stop()])
  ]);

  // Validate the commit graphs before exporting any bytes or publishing
  // to interpreter state. The existing return validator separately rejects
  // identities imported from parameters, so returned aliases cannot be
  // silently copied. Existing object's receiver commits still use their
  // previous code path.
  const checkRefs='numeric validate standalone writeback';
  const idx='NV standalone ref index',need='NV standalone refs';
  for(const x of [idx,need])g.gen.addVar(g.t.name,x,0);
  const refHeap=()=>g.item('NV ref heap',v(idx));
  g.body(g.define(checkRefs,[]),[
   g.set(need,n(0)),g.set(idx,n(1)),
   g.repeat(g.len('NV ref key'),[
    g.branch(eq(g.item('NV heap locked',refHeap()),n(0)),[
     g.branch(not(eq(g.item('NV heap kind',refHeap()),s('L'))),[g.set('NV bad',n(1)),stop()]),
     g.set(need,n(1)),g.clear('NV return seen'),g.clear('NV attr seen'),
     g.set('NV validate depth',n(0)),
     call('numeric validate graph %s %s %s',refHeap(),s('L'),s('attribute')),
     g.branch(eq(v('NV bad'),n(1)),[stop()])
    ]),
    g.change(idx,1)
   ])
  ]);
  before('bcontro_4hoe98ffo',[
   g.set(need,n(0)),
   g.branch(eq(v('NV obj id'),n(0)),[call(checkRefs),g.branch(eq(v('NV bad'),n(1)),[stop()])])
  ]);
  g.plug('bcontro_4hoe98ffo','CONDITION',[2,or(gt(v('NV obj id'),n(0)),eq(v(need),n(1)))]);
  return {guardedListWriteback:true,removed:sweep(g.t)};
 }
};
