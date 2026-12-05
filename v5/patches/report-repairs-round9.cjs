'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');

module.exports={id:'report-repairs-round9',apply(p){
 const g=new Graph(p,'report-repairs-round9'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),
  eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),lt=(x,y)=>g.op('lt',x,y),
  add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),mul=(x,y)=>g.op('multiply',x,y),div=(x,y)=>g.op('divide',x,y),mod=(x,y)=>g.op('mod',x,y),
  and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),not=x=>g.block('operator_not',{OPERAND:[2,x]}),
  join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)}),len=x=>g.block('operator_length',{STRING:g.rep(x)}),letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)}),
  floor=x=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:['floor',null]}),
  itemnum=(l,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(l)),
  repl=(l,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(l)),
  tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i),last=l=>g.item(l,g.len(l)),
  stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),fail=x=>g.call('fail %s',x);
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent,id);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot,id);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]),after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 const push=x=>g.add('VStack',x),drop=()=>g.del('VStack',s('last')),pop=x=>[g.set(x,last('VStack')),drop()],
  save=xs=>xs.map(x=>push(v(x))),restore=xs=>[...xs].reverse().flatMap(pop),
  result=(x,t)=>[g.set('ev',x),g.set('evtype',s(t)),g.set('evK',s(''))];
 const until=(c,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,c]});g.sub(id,body);return id;};
 const variable=x=>g.gen.addVar('Interpreter',x,0),resetList=x=>{g.gen.addList('Interpreter',x,[]);after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(x)]);};
 const guard=(id,c)=>g.plug(id,'CONDITION',[2,and(c,b[id].inputs.CONDITION[1])]);
 const extend=(id,c)=>g.plug(id,'CONDITION',[2,or(c,b[id].inputs.CONDITION[1])]);

 // An expression's counter is a recursion depth, not a lifetime budget.
 // Many legacy return branches bypass the manual decrement. Restore the
 // caller's exact state on every exit, including early return and error.
 const depthStack='Expression depth entries';resetList(depthStack);
 const evalRoot=g.proc('evalCtx828 %s %s %s');
 const exits=g.within(evalRoot,(z)=>z.opcode==='control_stop'&&z.fields.STOP_OPTION?.[0]==='this script');
 const depthRestore=()=>[g.set('fnlimit',last(depthStack)),g.del(depthStack,s('last'))];
 after(evalRoot,[g.add(depthStack,v('fnlimit'))]);
 for(const id of exits)before(id,depthRestore());
 const evalTail=g.entries(evalRoot).at(-1);after(evalTail,depthRestore());

 // A returned local name is not a name in the caller's lexical scope.
 // Legacy return-name metadata may be used only if it resolves to the
 // same typed value now; otherwise the assigned result stays independent.
 const checkedAlias='link matching returned alias %s %s';
 g.body(g.define(checkedAlias,['target','source']),[
   g.call('lookup %s',a('target')),g.branch(eq(v('found'),n(0)),[stop()]),
   push(g.item('Values',v('found'))),push(g.item('Types',v('found'))),
   g.call('lookup %s',a('source')),
   g.branch(and(gt(v('found'),n(0)),and(eq(g.item('Types',v('found')),last('VStack')),eq(g.item('Values',v('found')),g.item('VStack',sub(g.len('VStack'),n(1)))))),[
     drop(),drop(),g.call('alrec %s %s',a('target'),a('source')),stop(),
   ]),drop(),drop(),
 ]);
 replace('bproced_t1uniegxe',[g.call(checkedAlias,v('name'),v('rrN'))]);

 // The legacy mutation-name table is global to a run. A nested call
 // must publish only mutations performed in its own activation, not
 // names previously published by an unrelated caller or generator.
 // Keep a generation-qualified journal alongside the legacy table.
 const mutationKeys='Mutation activation keys',mutationScan='Mutation activation scan';resetList(mutationKeys);variable(mutationScan);
 const mutationPrefix=generation=>join(join(s('|'),generation),s('|'));
 const mutationKey=(generation,name)=>join(mutationPrefix(generation),name);
 const noteMutation='record mutation activation %s %s';
 g.body(g.define(noteMutation,['generation','name']),[
   g.branch(eq(itemnum(mutationKeys,mutationKey(a('generation'),a('name'))),n(0)),[g.add(mutationKeys,mutationKey(a('generation'),a('name')))]),
 ]);
 after(g.proc('publish %s'),[g.branch(gt(g.len('FrGen'),n(0)),[g.call(noteMutation,last('FrGen'),a('vn'))])]);
 guard('bcontro_nejqbme0x',gt(itemnum(mutationKeys,mutationKey(last('FrGen'),g.item('MName',v('mik')))),n(0)));
 before('bdatade_o44vxilff',[
   g.branch(gt(g.len('FrGen'),n(1)),[
     g.set(mutationScan,n(1)),until(gt(v(mutationScan),g.len('MSaveN')),[
       g.call(noteMutation,g.item('FrGen',sub(g.len('FrGen'),n(1))),g.item('MSaveN',v(mutationScan))),g.change(mutationScan,1),
     ]),
   ]),
   g.set(mutationScan,g.len(mutationKeys)),until(lt(v(mutationScan),n(1)),[
     g.branch(g.contains(g.item(mutationKeys,v(mutationScan)),mutationPrefix(last('FrGen'))),[g.del(mutationKeys,v(mutationScan))]),g.change(mutationScan,-1),
   ]),
 ]);

 // Metaclasses implement the protocol of *class objects*, not ordinary
 // instance objects. Preserve the explicit class receiver in their
 // methods, and dispatch the standard class-object operator entrypoints.
 const metaFor=x=>g.item('Class metaclass value',itemnum('Class metaclass key',x));
 const methodKey=(x,m)=>join(join(x,s('.')),m);
 const isMeta=x=>g.contains(join(join(s(','),g.item('ClsMro',itemnum('ClsName',x))),s(',')),s(',type,'));
 guard('bcontro_4xm35cd12',not(isMeta(v('curcls'))));
 const metaCall='invoke metaclass protocol %s %s %s %s';
 const mscan='metaclass protocol token',moff='metaclass protocol offset';
 variable(mscan);variable(moff);
 g.body(g.define(metaCall,['class','method','lo','hi']),[
   g.call('egSave764'),g.call('assign %s %s %s',s('@r9class'),a('class'),s('C')),
   g.add('Tok',s('@r9class')),g.add('Kind',s('I')),
   g.branch(not(gt(a('lo'),a('hi'))),[
     g.add('Tok',s(',')),g.add('Kind',s('O')),
     g.set(moff,sub(g.len('EG764Tok'),last('EG764Len'))),g.set(mscan,a('lo')),
     until(gt(v(mscan),a('hi')),[g.add('Tok',g.item('EG764Tok',add(v(moff),v(mscan)))),g.add('Kind',g.item('EG764Kind',add(v(moff),v(mscan)))),g.change(mscan,1)]),
   ]),g.set('count',g.len('Tok')),
   g.call('calluser %s %s %s',methodKey(metaFor(a('class')),a('method')),n(1),g.len('Tok')),
   ...save(['ev','evtype','evK','valueRef827']),g.call('egDrop764 %s',s('@r9class')),g.call('egRestore764'),...restore(['ev','evtype','evK','valueRef827']),
 ]);
 const hasMeta=(cls,method)=>and(not(eq(metaFor(cls()),s(''))),gt(itemnum('FnName',methodKey(metaFor(cls()),s(method))),n(0)));
 const metaIndex=g.branch(and(eq(v('xb'),s('C')),hasMeta(()=>v('xa'),'__getitem__')),[g.call(metaCall,v('xa'),s('__getitem__'),add(v('xbr'),n(1)),sub(a('hi'),n(1))),stop()]);
 before('bcontro_4vg481u5r',[metaIndex]);
 after(g.proc('asIter830 %s %s %s'),[g.branch(and(eq(a('type'),s('C')),hasMeta(()=>a('val'),'__iter__')),[
   g.call(metaCall,a('val'),s('__iter__'),n(1),n(0)),stop(),
 ])]);
 for(const [id,name] of [['bcontro_u6ch1cun','fnames'],['bcontro_uc7qcexj','name']])before(id,[
   g.branch(and(eq(v('evtype'),s('C')),hasMeta(()=>v('ev'),'__iter__')),[push(v(name)),g.call('asIter830 %s %s %s',v('ev'),s('C'),n(0)),...pop(name)]),
 ]);
 const metaMember='metaclass membership %s %s %s %s';
 g.body(g.define(metaMember,['class','value','type','op']),[
   g.call('egSave764'),g.call('assign %s %s %s',s('@r9member'),a('value'),a('type')),
   g.add('Tok',s('@r9member')),g.add('Kind',s('I')),g.set('count',n(1)),
   g.call(metaCall,a('class'),s('__contains__'),n(1),n(1)),
   ...save(['ev','evtype','evK']),g.call('egDrop764 %s',s('@r9member')),g.call('egRestore764'),...restore(['ev','evtype','evK']),
   g.branch(eq(v('error'),s('')),[g.call('truth %s %s',v('ev'),v('evtype')),g.set('ev',v('truthv')),g.set('evtype',s('B')),g.set('evK',s('')),g.branch(eq(a('op'),s('notin')),[g.set('ev',sub(n(1),v('ev')))])]),
 ]);
 before('bcontro_rix1089zo',[g.branch(and(eq(v('evtype'),s('C')),and(or(eq(a('op'),s('in')),eq(a('op'),s('notin'))),hasMeta(()=>v('ev'),'__contains__'))),[
   g.call(metaMember,v('ev'),a('leftval'),a('lefttype'),a('op')),stop(),
 ])]);
 // The default metaclass allocator is inherited when a metaclass only
 // supplies other methods. Iterator construction uses the same view
 // conversion as all other consumers rather than treating a view's
 // reference id as though it were an encoded list.
 replace('bproced_2ifrxrnhy',[g.branch(gt(itemnum('FnName',methodKey(metaFor(a('class')),s('__new__'))),n(0)),[
   g.call('invoke metaclass new %s %s %s %s',metaFor(a('class')),a('class'),v('meta base data'),v('meta namespace')),
 ],[g.call('install class namespace %s %s',a('class'),v('meta namespace'))])]);
 before('bcontro_73goibqo',[g.branch(or(or(eq(v('evtype'),s('K')),eq(v('evtype'),s('V'))),or(eq(v('evtype'),s('I')),eq(v('evtype'),s('C')))),[
   g.call('asIter830 %s %s %s',v('ev'),v('evtype'),n(0)),g.set('pending',n(1)),stop(),
 ])]);
 before('bcontro_7hnisdqb',[g.branch(and(eq(v('evtype'),s('C')),or(eq(a('fn'),s('list')),eq(a('fn'),s('tuple')))),[g.call('asIter830 %s %s %s',v('ev'),s('C'),n(0))])]);
 before('bcontro_r0mtlm30o',[g.branch(eq(v('evtype'),s('O')),[g.call('objiter'),g.branch(not(eq(v('error'),s(''))),[stop()])])]);

 // Copied inherited methods execute the same lexical suite as their
 // original. Their frame metadata must therefore reference that suite's
 // local-name range, not a placeholder or another method's row.
 const copyLocals=()=>[
   until(not(lt(g.len('FnLocB'),sub(g.len('FnName'),n(1)))),[g.add('FnLocB',add(g.len('FnLocN'),n(1))),g.add('FnLocL',n(0))]),
   g.add('FnLocB',g.item('FnLocB',v('cpk'))),g.add('FnLocL',g.item('FnLocL',v('cpk'))),
   until(not(lt(g.len('CloB'),sub(g.len('FnName'),n(1)))),[g.add('CloB',add(g.len('CloN'),n(1))),g.add('CloL',n(0))]),
   g.add('CloB',g.item('CloB',v('cpk'))),g.add('CloL',g.item('CloL',v('cpk'))),
 ];
 for(const id of ['bdataad_8qxtf2h90','bdataad_b7l5ndw14'])after(id,copyLocals());

 // object.__new__(cls) allocates a Python instance without invoking
 // __init__. The inherited allocator must also be callable as cls.__new__.
 const rawNew='allocate default object %s';
 g.body(g.define(rawNew,['args']),[
   g.call('listlen %s',a('args')),g.branch(not(eq(v('ev'),n(1))),[fail(s('TypeError: object.__new__ takes exactly one argument')),stop()]),
   g.call('listitem %s %s',a('args'),n(1)),g.branch(not(eq(v('evtype'),s('C'))),[fail(s('TypeError: object.__new__ requires a class')),stop()]),
   g.add('InstCls',v('ev')),...result(g.len('InstCls'),'O'),
 ]);
 // Insert after the depth entry, so this early-return branch participates
 // in the same cleanup as the original expression evaluator.
 const newBranch=g.branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('.')),and(eq(tok(add(a('lo'),n(2))),s('__new__')),and(eq(tok(add(a('lo'),n(3))),s('(')),eq(tok(a('hi')),s(')')))))),[
   g.call('lookup %s',tok(a('lo'))),
   g.branch(or(eq(tok(a('lo')),s('object')),and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('C')))),[
     g.branch(eq(tok(a('lo')),s('object')),[g.set('cs776found',n(0))],[g.call('nameHas776FnName %s',methodKey(g.item('Values',v('found')),s('__new__')))]),
     g.branch(eq(v('cs776found'),n(0)),[
       g.call('callEnd830 %s %s',add(a('lo'),n(3)),a('hi')),g.branch(eq(v('scanEnd830'),a('hi')),[
         g.call('ex232args %s %s',add(a('lo'),n(4)),sub(a('hi'),n(1))),g.branch(eq(v('error'),s('')),[g.call(rawNew,v('ev'))]),...depthRestore(),stop(),
       ]),
     ]),
   ]),
 ]);
 after(g.entries(evalRoot)[0],[newBranch]);
 // __class__ is a class-valued attribute, not an instance method named
 // '__class__'. Evaluate it before dispatching the constructor call.
 after(newBranch,[g.branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('.')),and(eq(tok(add(a('lo'),n(2))),s('__class__')),and(eq(tok(add(a('lo'),n(3))),s('(')),eq(tok(a('hi')),s(')')))))),[
   g.call('callEnd830 %s %s',add(a('lo'),n(3)),a('hi')),g.branch(eq(v('scanEnd830'),a('hi')),[
     g.call('evalCtx828 %s %s %s',a('lo'),add(a('lo'),n(2)),n(0)),
     g.branch(eq(v('error'),s('')),[g.call('invoke callable value %s %s %s %s',v('ev'),v('evtype'),add(a('lo'),n(4)),sub(a('hi'),n(1)))]),...depthRestore(),stop(),
   ]),
 ])]);

 // A mutable set stored in a dictionary is still the same set when read
 // through a subscript or setdefault. Reuse the existing reference codec,
 // with separate type metadata so older list/dict records stay compatible.
 const setRefs='Reference set ids';resetList(setRefs);
 const isSetRef=id=>gt(itemnum(setRefs,id),n(0));
 after('bdatase_1sev8pnv3',[g.branch(and(eq(a('kind'),s('E')),not(isSetRef(v('ev')))),[g.add(setRefs,v('ev'))])]);
 after('bdatase_1u239bz6j',[g.branch(isSetRef(v('itemRef827')),[g.set('evtype',s('E'))])]);
 extend('bcontro_as1cve9f',eq(v('d9vt'),s('E')));
 after('bcontro_b4ftqnnq',[g.branch(isSetRef(v('valueRef827')),[g.set('evtype',s('E'))])]);
 g.plug('bcontro_6ebepdyn','CONDITION',[2,and(gt(v('found'),n(0)),or(or(eq(g.item('Types',v('found')),s('L')),eq(g.item('Types',v('found')),s('D'))),eq(g.item('Types',v('found')),s('E'))))]);
 // Preserve set identities when rebuilding a dictionary whose unchanged
 // entries are already encoded as references.
 extend('bcontro_1taei3wf',and(gt(v('itemRef827'),n(0)),eq(v('evtype'),s('E'))));

 // Dictionary subscript assignment is a container insertion just like
 // a literal or setdefault. Store newly assigned mutable values as
 // references, including through a nested attribute path. Do not turn
 // internal writeback of an existing record into a separate object.
 const dstore='dictionary indexed stored value',dstoreT='dictionary indexed stored type';variable(dstore);variable(dstoreT);
 after('bdatase_6jh7r7mg3',[
   g.set(dstore,v('isVal')),g.set(dstoreT,v('isValT')),
   g.branch(and(eq(v('p8mut'),n(0)),or(or(eq(v('isValT'),s('L')),eq(v('isValT'),s('D'))),eq(v('isValT'),s('E')))),[
     g.branch(and(gt(v('valueRef827'),n(0)),eq(g.item('RefData826',v('valueRef827')),v('isValR'))),[
       g.set(dstore,v('valueRef827')),g.branch(eq(v('isValT'),s('D')),[g.set(dstoreT,s('&'))],[g.set(dstoreT,s('!'))]),
     ],[
       g.call('packRef827 %s %s %s %s',add(v('isSp'),n(2)),a('hi'),v('isValR'),v('isValT')),g.set(dstore,v('ev')),g.set(dstoreT,v('evtype')),
     ]),
   ]),
 ]);
 replace('bdatase_6kyuo03pq',[g.set('isNew',join(v('isNew'),join(v('lsep'),join(v(dstoreT),v(dstore)))))]);
 replace('bproced_6lgxfrfzj',[g.call('assign %s %s %s',tok(a('lo')),join(join(v('isRec'),v('isKeyF')),join(join(v('lsep'),v(dstoreT)),v(dstore))),s('D'))]);

 // Cache parsed immutable serialized records on repeated large-list
 // reads. Keep the encoded reference id rather than caching its mutable
 // referent. This accelerates repeated matrix/list scans and nested loops.
 const ck='Sequence cache keys',cs='Sequence cache starts',cc='Sequence cache counts',cv='Sequence cache values',ct='Sequence cache types',cr='Sequence cache recent';
 for(const l of [ck,cs,cc,cv,ct,cr])resetList(l);
 for(const x of ['sequence cache row','sequence cache scan','sequence cache begin','sequence cache text','sequence cache count','sequence cache type','sequence cache position'])variable(x);
 const cacheBuild='cache serialized sequence %s';
 const cacheEmit='cache sequence entry %s';
 g.body(g.define(cacheEmit,['entry']),[
   g.set('sequence cache type',letter(n(1),a('entry'))),
   g.call('substr %s %s %s',a('entry'),n(2),len(a('entry'))),g.call('lunesc %s',v('ev')),
   g.add(cv,v('ev')),g.add(ct,v('sequence cache type')),g.change('sequence cache count',1),
 ]);
 g.body(g.define(cacheBuild,['data']),[
   g.branch(or(gt(g.len(ck),n(63)),gt(g.len(cv),n(8192))),[... [ck,cs,cc,cv,ct].map(l=>g.clear(l))]),
   g.add(ck,a('data')),g.add(cs,add(g.len(cv),n(1))),g.set('sequence cache count',n(0)),
   g.set('sequence cache scan',n(2)),g.set('sequence cache text',s('')),
   until(gt(v('sequence cache scan'),len(a('data'))),[
     g.branch(eq(letter(v('sequence cache scan'),a('data')),v('lsep')),[
       g.call(cacheEmit,v('sequence cache text')),g.set('sequence cache text',s('')),
     ],[g.set('sequence cache text',join(v('sequence cache text'),letter(v('sequence cache scan'),a('data'))))]),
     g.change('sequence cache scan',1),
   ]),g.branch(not(eq(v('sequence cache text'),s(''))),[g.call(cacheEmit,v('sequence cache text'))]),g.add(cc,v('sequence cache count')),
 ]);
 const cacheRead='read cached sequence %s %s';
 g.body(g.define(cacheRead,['row','index']),[
   ...result(s(''),'S'),g.set('itemRef827',n(0)),
   g.branch(or(lt(a('index'),n(1)),gt(a('index'),g.item(cc,a('row')))),[stop()]),
   g.set('sequence cache position',sub(add(g.item(cs,a('row')),a('index')),n(1))),
   g.set('ev',g.item(cv,v('sequence cache position'))),g.set('evtype',g.item(ct,v('sequence cache position'))),
   g.branch(or(eq(v('evtype'),s('&')),eq(v('evtype'),s('!'))),[
     g.set('itemRef827',v('ev')),g.branch(eq(v('evtype'),s('&')),[g.set('evtype',s('D'))],[g.branch(isSetRef(v('itemRef827')),[g.set('evtype',s('E'))],[g.set('evtype',s('L'))])]),g.set('ev',g.item('RefData826',v('itemRef827'))),
   ]),
   g.branch(and(eq(v('evtype'),s('C')),and(eq(letter(n(1),v('ev')),s('P')),and(eq(letter(n(2),v('ev')),s('X')),g.contains(v('ev'),s(','))))),[g.call('substr %s %s %s',v('ev'),n(3),len(v('ev'))),g.set('evtype',s('CPX'))]),
 ]);
 after(g.proc('listitem %s %s'),[
   g.branch(and(gt(len(a('s')),n(127)),and(eq(letter(n(1),a('s')),v('lsep')),eq(mod(a('idx'),n(1)),n(0)))),[
     g.set('sequence cache row',itemnum(ck,a('s'))),
     g.branch(eq(v('sequence cache row'),n(0)),[
       g.branch(gt(itemnum(cr,a('s')),n(0)),[g.call(cacheBuild,a('s')),g.set('sequence cache row',itemnum(ck,a('s')))],
         [g.add(cr,a('s')),g.branch(gt(g.len(cr),n(16)),[g.del(cr,n(1))])]),
     ]),g.branch(gt(v('sequence cache row'),n(0)),[g.call(cacheRead,v('sequence cache row'),a('idx')),stop()]),
   ]),
 ]);
 after(g.proc('listlen %s'),[g.branch(gt(itemnum(ck,a('s')),n(0)),[...result(g.item(cc,itemnum(ck,a('s'))),'N'),stop()])]);

 // Exact nonnegative bitwise arithmetic in base 16 instead of repeatedly
 // extracting individual bits. Tables contain only the operation's truth
 // values; large/negative integers retain the existing slow path.
 const tables={'&':'Bit nibble and','|':'Bit nibble or','^':'Bit nibble xor'};
 for(const [op,name] of Object.entries(tables)){
   const values=Array.from({length:256},(_,i)=>{const x=i>>4,y=i&15;return op==='&'?x&y:op==='|'?x|y:x^y;});
   g.gen.addList('Interpreter',name,values);
 }
 for(const x of ['bit nibble a','bit nibble b','bit nibble place','bit nibble result','bit nibble index','bit nibble value'])variable(x);
 const fastBit='nonnegative nibble bitwise %s %s %s';
 g.body(g.define(fastBit,['a','b','op']),[
   g.set('bit nibble a',a('a')),g.set('bit nibble b',a('b')),g.set('bit nibble place',n(1)),g.set('bit nibble result',n(0)),
   until(and(eq(v('bit nibble a'),n(0)),eq(v('bit nibble b'),n(0))),[
     g.set('bit nibble index',add(add(mul(mod(v('bit nibble a'),n(16)),n(16)),mod(v('bit nibble b'),n(16))),n(1))),
     ...Object.entries(tables).map(([op,name])=>g.branch(eq(a('op'),s(op)),[g.set('bit nibble value',g.item(name,v('bit nibble index')))])),
     g.set('bit nibble result',add(v('bit nibble result'),mul(v('bit nibble value'),v('bit nibble place')))),
     g.set('bit nibble a',floor(div(v('bit nibble a'),n(16)))),g.set('bit nibble b',floor(div(v('bit nibble b'),n(16)))),g.set('bit nibble place',mul(v('bit nibble place'),n(16))),
   ]),...result(v('bit nibble result'),'N'),
 ]);
 const safeInt=x=>and(not(lt(x(),n(0))),and(not(gt(x(),n(9007199254740991))),eq(mod(x(),n(1)),n(0))));
 after(g.proc('bitop %s %s %s'),[g.branch(and(and(safeInt(()=>a('a')),safeInt(()=>a('b'))),or(or(eq(a('op'),s('&')),eq(a('op'),s('|'))),eq(a('op'),s('^')))),[g.call(fastBit,a('a'),a('b'),a('op')),stop()])]);

 // The transactional numeric VM already supports exact modular arithmetic
 // but previously refused short methods without range(). Let its guarded
 // compiler also consider methods containing an integer mask; unsupported
 // operations still fall back before publishing state.
 const modularCandidate='NC modular candidate';variable(modularCandidate);
 g.plug('bcontro_49pee4v0c','CONDITION',[2,or(not(eq(g.item('FnKind',a('fn')),s('D'))),gt(g.item('CloL',a('fn')),n(0)))]);
 after('bdatase_49uhselm5',[g.set(modularCandidate,n(0))]);
 before('bdatach_4a9rvbzq5',[g.branch(and(g.contains(g.item('Src267',v('NC i')),s('&')),g.contains(g.item('Src267',v('NC i')),s('0x'))),[g.set(modularCandidate,n(1))])]);
 extend('bcontro_4ajgapae3',eq(v(modularCandidate),n(1)));

 return {removed:sweep(g.t),expressionExits:exits.length};
}};
