'use strict';
const {Graph,sweep}=require('../graph.cjs');
module.exports={
 id:'round23-closure',
 apply(project){
  const g=new Graph(project,'round23-closure'),b=g.b;
  const a=x=>g.arg(x),v=x=>g.v(x),s=x=>g.text(x),n=x=>g.num(x);
  const set=(k,x)=>g.set(k,x),call=(k,...args)=>g.call(k,...args);
  const row=(l,i)=>g.item(l,i),eq=(l,r)=>g.op('equals',l,r),gt=(l,r)=>g.op('gt',l,r),add=(l,r)=>g.op('add',l,r);
  const and=(l,r)=>g.block('operator_and',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const or=(l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]});
  const not=t=>g.block('operator_not',{OPERAND:[2,t]});
  const join=(l,r)=>g.block('operator_join',{STRING1:g.rep(l),STRING2:g.rep(r)});
  const letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(n(i)),STRING:g.rep(x)});
  const length=x=>g.block('operator_length',{STRING:g.rep(x)});
  const idx=(l,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(l));
  const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
  const after=(k,...ops)=>g.body(k,[...ops,...g.entries(k)]);
  const inside=(k,...ops)=>g.sub(k,[...ops,...g.chain(b[k].inputs.SUBSTACK[1])]);
  const typed=(t,x)=>[set('ev',x),set('evtype',s(t)),set('evK',s(''))];
  const reg=x=>{const k='Closure23 '+x;g.gen.addVar(g.t.name,k,0);return k;};

  // A generator is its own iterator. Returning an ItSrc wrapper loses
  // identity and prevents use of the full generator protocol.
  const it='bcontro_5hrx8gqv';
  g.plug(it,'CONDITION',[2,or(b[it].inputs.CONDITION[1],eq(v('evtype'),s('G')))]);

  // GHGen identifies the activation, not just the code object: nested
  // calls may legitimately resume *other* generators of the same function.
  const running=id=>and(gt(row('GHGen',id()),n(0)),gt(idx('FrGen',row('GHGen',id())),n(0)));
  after(g.proc('calluser %s %s %s'),g.branch(and(gt(v('gcur'),n(0)),running(()=>v('gcur'))),[
   set('gcur',n(0)),call('fail %s',s('ValueError: generator already executing')),stop()
  ]));
  // Keep both ordinary and chained method calls on the same resume path
  // as next(g, default), including StopIteration.value propagation.
  for(const k of ['bcontro_t28tvkhd','v5:Interpreter:570']){
   const key=()=>row('Tok',add(a('lo'),n(2)));
   inside(k,...['__next__','__iter__'].flatMap(name=>[
    call('nameEq776 %s %s',key(),s(name)),g.branch(eq(v('cs776ok'),n(1)),[
     g.branch(gt(a('hi'),add(a('lo'),n(4))),[
      call('ex232args %s %s',add(a('lo'),n(4)),g.op('subtract',a('hi'),n(1))),
      g.branch(eq(v('error'),s('')),[call('fail %s',s('TypeError: '+name+' takes no arguments'))]),stop()
     ]),
     ...(name==='__iter__'?typed('G',v('xa')):[
      call('egSave764'),call('nextPull785 %s %s',v('xa'),s('G')),call('egRestore764')
     ]),stop()
    ])
   ]));
  }
  const info='generator metadata 23 %s %s',gid=reg('generator id');
  g.body(g.define(info,['tag','key']),[
   call('substr %s %s %s',a('tag'),n(3),length(a('tag'))),set(gid,v('ev')),
   g.branch(eq(a('key'),s('gi_running')),[
    ...typed('B',n(0)),g.branch(running(()=>v(gid)),[set('ev',n(1))]),stop()
   ]),
   g.branch(or(not(gt(v(gid),n(0))),gt(idx('GXSynthetic782',row('GHFn',v(gid))),n(0))),[
    ...typed('S',s('<genexpr>')),stop()
   ]),
   call('function attribute read %s %s',row('GHFn',v(gid)),s('__name__'))
  ]);
  for(const [k,attr] of [['bcontro_nm3uk2ox',()=>row('Tok',add(a('lo'),n(2)))],['bcontro_nr4l6mc9',()=>v('atnm')]]){
   const p=b[k].parent;
   const seq=g.chain(k);
   const block=g.branch(and(eq(v('evtype'),s('G')),or(eq(attr(),s('__name__')),eq(attr(),s('gi_running')))),[
    call(info,v('ev'),attr()),set('fnlimit',row('Expression depth entries',s('last'))),g.del('Expression depth entries',s('last')),stop()
   ]);
   if(b[p].next===k)g.body(p,[block,...seq]);
   else g.sub(p,[block,...seq],Object.keys(b[p].inputs).find(x=>b[p].inputs[x][1]===k));
  }
  // Anonymous functions are stored by internal #lambdaNN names; only
  // normalise the user-facing attribute, leaving dispatch untouched.
  after('bdatase_m5amc48q',g.branch(and(eq(letter(1,v('ev')),s('#')),g.contains(v('ev'),s('#lambda'))),[
   set('ev',s('<lambda>'))
  ]));
  // FnDef holds one escaped typed cell per formal default. Preserve the
  // original records, splitting at * and *args without re-evaluating code.
  const defaults='read signature defaults 23 %s %s',pos=reg('param row'),kw=reg('keyword only'),out=reg('encoded defaults');
  const param=()=>row('FnPar',v(pos)),cell=()=>row('FnDef',v(pos));
  g.body(g.define(defaults,['fn','keywords']),[
   set(pos,row('FnPO',a('fn'))),set(kw,n(0)),set(out,s('')),
   g.repeat(row('FnPN',a('fn')),[
    g.branch(eq(letter(1,param()),s('*')),[set(kw,n(1))],[
     g.branch(and(eq(v(kw),a('keywords')),not(eq(cell(),s('')))),[
      g.branch(eq(v(kw),n(1)),[set(out,join(v(out),join(join(v('lsep'),s('S')),param())))]),
      set(out,join(v(out),cell()))
     ])
    ]),g.change(pos,1)
   ]),
   g.branch(eq(v(out),s('')),[...typed('Z',s('')),stop()]),
   ...typed('T',v(out)),g.branch(eq(a('keywords'),n(1)),[set('evtype',s('D'))])
  ]);
  after('bcontro_mfldfwgh',...['__defaults__','__kwdefaults__'].map((k,i)=>g.branch(eq(a('name'),s(k)),[call(defaults,a('id'),n(i)),stop()])));
  return {generatorProtocol:true,callableMetadata:true,removed:sweep(g.t)};
 }
};
