'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round22-numeric-strings-and-scalar-receivers',
 apply(project){
  const g=new Graph(project,'round22-numeric-strings-and-scalar-receivers'),b=g.b;
  const n=x=>g.num(x),s=x=>g.text(x),v=x=>g.v(x),a=x=>g.arg(x);
  const eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),lt=(l,r)=>g.op('lt',l,r),add=(l,r)=>g.op('add',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const call=(p,...x)=>g.call(p,...x);
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const fail=cond=>g.branch(cond,[g.set('NV bad',n(1)),stop()]);
  const join=(l,r)=>g.block('operator_join',{STRING1:g.rep(l),STRING2:g.rep(r)});
  const length=x=>g.block('operator_length',{STRING:g.rep(x)});
  const seq=t=>or(eq(t(),s('L')),eq(t(),s('T')));
  const repl=(l,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(l));
  const before=(old,cmds)=>{
   const p=b[old].parent,ids=[...cmds,old,...g.entries(old)];
   if(b[p].next===old)g.body(p,ids);
   else {const k=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);assert(k,old);g.sub(p,ids,k);}
  };
  const until=(test,cmds)=>{const k=g.block('control_repeat_until',{CONDITION:[2,test]});g.sub(k,cmds);return k;};
  const pos='NV22 text position',out='NV22 text buffer',objIndex='NV22 receiver attribute';
  const foundKind='NC22 string loop feature';
  for(const x of [pos,out,objIndex,foundKind])g.gen.addVar(g.t.name,x,0);

  const indexGet=g.proc('numeric get index %s %s %s %s');
  g.body(indexGet,[
   g.branch(eq(a('type'),s('S')),[
    fail(not(or(eq(a('index type'),s('N')),eq(a('index type'),s('B'))))),
    call('uScan829 %s %s',a('heap'),n(1)),g.set(pos,a('index')),
    g.branch(lt(v(pos),n(0)),[g.set(pos,add(v(pos),v('uLen829')))]),
    fail(or(lt(v(pos),n(0)),not(lt(v(pos),v('uLen829'))))),
    g.set('NV val',g.item('UChars829',add(v(pos),n(1)))),g.set('NV typ',s('S')),stop()
   ]),
   ...g.entries(indexGet)
  ]);
  // list(text) copies Unicode characters, rather than UTF-16 code units.
  before('bcontro_2yqw4pnz4',[
   g.branch(and(eq(a('name'),s('list')),eq(v('NV typ'),s('S'))),[
    call('uScan829 %s %s',v('NV val'),n(1)),
    fail(gt(v('uLen829'),n(20000))),
    call('numeric allocate %s %s %s %s',v('uLen829'),v('uLen829'),s('L'),n(0)),
    fail(eq(v('NV bad'),n(1))),g.set(pos,n(0)),
    g.repeat(v('uLen829'),[
     repl('NV heap value',add(g.item('NV heap start',v('NV heap')),v(pos)),g.item('UChars829',add(v(pos),n(1)))),
     repl('NV heap type',add(g.item('NV heap start',v('NV heap')),v(pos)),s('S')),
     g.change(pos,1)
    ]),
    g.add('NV value',v('NV heap')),g.add('NV type',s('L')),stop()
   ])
  ]);
  before('bcontro_37fhdep04',[
   g.branch(and(eq(a('op'),n(17)),and(eq(v('NV ltype'),s('S')),eq(v('NV rtype'),s('S')))),[
    fail(gt(add(length(v('NV lhs')),length(v('NV rhs'))),n(16384))),
    g.add('NV value',join(v('NV lhs'),v('NV rhs'))),g.add('NV type',s('S')),stop()
   ])
  ]);
  const j='numeric join text sequence %s %s';
  const cell=()=>add(g.item('NV heap start',a('heap')),v(pos));
  g.body(g.define(j,['sep','heap']),[
   g.set(pos,n(0)),g.set(out,s('')),
   until(not(lt(v(pos),g.item('NV heap size',a('heap')))),[
    fail(not(eq(g.item('NV heap type',cell()),s('S')))),
    g.branch(gt(v(pos),n(0)),[g.set(out,join(v(out),a('sep')))]),
    g.set(out,join(v(out),g.item('NV heap value',cell()))),
    fail(gt(length(v(out)),n(16384))),
    g.change(pos,1)
   ]),
   g.add('NV value',v(out)),g.add('NV type',s('S'))
  ]);
  before('bcontro_2nlbczun8',[
   g.branch(and(eq(a('name'),s('join')),and(eq(a('argc'),n(1)),eq(g.item('NV type',v('NV receiver')),s('S')))),[
    call('numeric pop two'),fail(not(seq(()=>v('NV rtype')))),
    call(j,v('NV lhs'),v('NV rhs')),stop()
   ])
  ]);

  // An ordinary numeric function may transact against one explicitly
  // imported, non-dynamic instance with only scalar attributes. This uses
  // the same import, method resolution and atomic publish as a self call.
  const inst='numeric import scalar instance argument %s';
  const allowed=()=>or(or(eq(g.item('NV obj type',v(objIndex)),s('N')),eq(g.item('NV obj type',v(objIndex)),s('F'))),
    or(eq(g.item('NV obj type',v(objIndex)),s('B')),or(eq(g.item('NV obj type',v(objIndex)),s('Z')),eq(g.item('NV obj type',v(objIndex)),s('S')))));
  g.body(g.define(inst,['id']),[
   g.branch(gt(v('NV obj id'),n(0)),[
    fail(not(eq(v('NV obj id'),a('id'))))
   ],[
    call('numeric import instance %s',a('id')),fail(eq(v('NV bad'),n(1))),
    g.set(objIndex,n(1)),
    g.repeat(g.len('NV obj type'),[fail(not(allowed())),g.change(objIndex,1)])
   ]),
   g.add('NV value',a('id')),g.add('NV type',s('O'))
  ]);
  before('bdatase_2d00di3rz',[
   g.branch(eq(g.item('Types',v('found')),s('O')),[
    call(inst,g.item('Values',v('found'))),stop()
   ])
  ]);
  // An imported argument is not an implicit receiver of the outer frame.
  const init='bproced_4gq3ye49f';
  const args=JSON.parse(b[init].mutation.argumentids);
  g.plug(init,args[3],g.rep(g.op('multiply',v('NV obj id'),
    gt(g.item('NC self slot',v('NC cache')),n(0)))));

  // Permit the guarded VM to try loops whose work is dominated by a
  // sequence conversion or an instance call; this is only eligibility.
  before('bcontro_4aauz2rpm',[g.set(foundKind,n(0))]);
  const src=()=>g.item('Src267',v('NC i'));
  before('bdatach_4a9rvbzq5',[
   g.branch(or(g.contains(src(),s('list(')),g.contains(src(),s('.join('))),[g.set(foundKind,n(1))])
  ]);
  const guard='bcontro_4ajgapae3';
  g.plug(guard,'CONDITION',[2,or(b[guard].inputs.CONDITION[1],and(eq(v('NC temp'),n(1)),eq(v(foundKind),n(1))))]);
  return {unicodeNumericStringPaths:true,guardedReceiverArgument:true,removed:sweep(g.t)};
 }
};
