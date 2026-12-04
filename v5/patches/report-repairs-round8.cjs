'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round8',apply(p){
 const g=new Graph(p,'report-repairs-round8'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),lt=(x,y)=>g.op('lt',x,y),add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),not=x=>g.block('operator_not',{OPERAND:[2,x]}),join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
 const tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i),last=l=>g.item(l,g.len(l)),stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),fail=x=>g.call('fail %s',x);
 const push=x=>g.add('VStack',x),drop=()=>g.del('VStack',s('last')),pop=x=>[g.set(x,last('VStack')),drop()];
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent,id);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot,id);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]),after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 const guard=(id,cond)=>g.plug(id,'CONDITION',[2,and(cond,b[id].inputs.CONDITION[1])]);
 const until=(c,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,c]});g.sub(id,body);return id;};
 const result=(x,t)=>[g.set('ev',x),g.set('evtype',s(t)),g.set('evK',s(''))];
 const isRef=(r,x)=>and(gt(r,n(0)),eq(g.item('RefData826',r),x));
 // Fresh expression results must not adopt an unrelated nested operand's
 // reference. Preserve aliases only when the data matches that reference.
 for(const id of ['bcontro_t77f4bq5','bcontro_to9w8277'])guard(id,isRef(v('valueRef827'),v('ev')));
 guard('bcontro_6g29cru1',isRef(v('valueRef827'),v('isVal')));
 after('bwr_owj8o5z0s',[g.set('valueRef827',n(0))]);
 after('bwr_owne9yxv4',[g.set('valueRef827',n(0))]);
 // Values emitted by dictionary views must retain their actual mutable
 // reference, rather than snapshotting the expanded list/dictionary.
 const packCurrent=()=>g.branch(and(gt(v('itemRef827'),n(0)),or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D')))),[
   g.set('ev',v('itemRef827')),g.branch(eq(v('evtype'),s('D')),[g.set('evtype',s('&'))],[g.set('evtype',s('!'))])
 ]);
 before('bdatase_7cynvpodw',[packCurrent()]);
 before('bdatase_7c6ok15da',[packCurrent()]);
 // Subscripting a dictionary must return the element identity just as
 // list subscripting does. Otherwise a mutating method on d[k] replaces
 // the reference slot with a detached snapshot.
 for(const id of ['bproced_5wli95ns','bproced_ig5cdi14','bproced_4c1f16otv','bproced_5950b178','bproced_i5vgil0z','bproced_4b04rslho'])
   after(id,[g.set('valueRef827',v('itemRef827'))]);
 for(const id of ['bcontro_p1cz095m','bcontro_p0ttssfg','bcontro_osxbb48d','bcontro_oroq8ksp'])
   before(id,[g.set('valueRef827',n(0)),g.set('itemRef827',n(0))]);
 after('bproced_7h1sc9ypm',[g.set('valueRef827',v('itemRef827'))]);
 before('bproced_9i3bugqib',[packCurrent()]);
 // A sorting key (and any other callval consumer) receives the original
 // typed object, not its textual repr, which may be non-Python syntax.
 const keyArgs='prepare typed callback arguments %s %s %s %s %s';
 g.body(g.define(keyArgs,['x','xt','y','yt','two']),[
   g.call('assign %s %s %s',s('__p4v'),a('x'),a('xt')),
   g.branch(eq(a('two'),n(1)),[
     g.call('assign %s %s %s',s('__p4v2'),a('y'),a('yt')),g.call('tokenize %s',s('__p4v,__p4v2')),
   ],[g.call('tokenize %s',s('__p4v'))]),
 ]);
 replace('bcontro_16thq6l2ra',[g.call('egSave764'),g.call(keyArgs,v('p4v'),v('p4vt'),v('p4v2'),v('p4vt2'),v('p4two'))]);
 replace('bproced_brslf6q8k',[push(v('ev')),push(v('evtype')),push(v('evK')),g.call('egDrop764 %s',s('__p4v')),g.call('egDrop764 %s',s('__p4v2')),...pop('evK'),...pop('evtype'),...pop('ev'),g.call('egRestore764')]);
 // A call whose callee is a subscription (e.g. namespace[key](x))
 // evaluates the whole callee before invoking it. Do not misclassify it
 // as an instance method on the first dot in the source.
 const scan='scan subscript callable %s %s',idx='postfix call token',depth='postfix call nesting',opn='postfix call open',valid='postfix call valid';
 for(const x of [idx,depth,opn,valid])g.gen.addVar('Interpreter',x,0);
 g.body(g.define(scan,['lo','hi']),[
   g.set(idx,a('lo')),g.set(depth,n(0)),g.set(opn,n(0)),g.set(valid,n(1)),
   until(or(gt(v(idx),a('hi')),eq(v(valid),n(0))),[
     g.branch(not(eq(kind(v(idx)),s('S'))),[
       g.branch(g.contains(s('([{'),tok(v(idx))),[
         g.branch(and(eq(v(depth),n(0)),and(eq(tok(v(idx)),s('(')),eq(tok(sub(v(idx),n(1))),s(']')))),[g.set(opn,v(idx))]),
         g.change(depth,1),
       ],[g.branch(g.contains(s(')]}'),tok(v(idx))),[
         g.change(depth,-1),g.branch(and(eq(v(depth),n(0)),and(gt(v(opn),n(0)),lt(v(idx),a('hi')))),[g.set(opn,n(0))]),
       ],[g.branch(and(eq(v(depth),n(0)),or(g.contains(s('+-*/%<>=!&|^~,:'),g.block('operator_letter_of',{LETTER:g.rep(n(1)),STRING:g.rep(tok(v(idx)))})),g.contains(s('|and|or|if|else|not|in|is|lambda|for|yield|await|'),join(join(s('|'),tok(v(idx))),s('|'))))),[g.set(valid,n(0))])])]),
     ]),g.change(idx,1),
   ]),
 ]);
 const callee='invoke subscription callable %s %s %s';
 g.body(g.define(callee,['lo','open','hi']),[
   g.call('evalCtx828 %s %s %s',a('lo'),sub(a('open'),n(1)),n(0)),
   g.branch(eq(v('error'),s('')),[g.call('invoke callable value %s %s %s %s',v('ev'),v('evtype'),add(a('open'),n(1)),sub(a('hi'),n(1)))]),
 ]);
 after(g.proc('evalCtx828 %s %s %s'),[g.branch(and(gt(a('hi'),add(a('lo'),n(3))),and(eq(tok(a('hi')),s(')')),gt(g.block('data_itemnumoflist',{ITEM:g.rep(s(']'))},g.gen.LISTF('Tok')),n(0)))),[
   g.call(scan,a('lo'),a('hi')),g.branch(and(eq(v(valid),n(1)),gt(v(opn),n(0))),[g.call(callee,a('lo'),v(opn),a('hi')),stop()]),
 ])]);
 // Slice objects passed to user __getitem__ can in turn be used to index
 // built-in sequences. Reuse the existing bounds and slicing primitives.
 const sliceApply='apply slice bounds %s %s %s %s %s %s %s %s';
 g.body(g.define(sliceApply,['data','kind','start','st','end','et','step','spt']),[
   g.call('sliceIndex831 %s %s',a('step'),a('spt')),g.branch(not(eq(v('error'),s(''))),[stop()]),
   g.branch(eq(v('evtype'),s('Z')),[g.set('ev',n(1))]),
   g.branch(eq(v('ev'),n(0)),[fail(s('ValueError: slice step cannot be zero')),stop()]),
   g.call('sliceStart831 %s %s %s %s %s %s %s %s',a('data'),a('kind'),n(0),a('start'),a('st'),a('end'),a('et'),v('ev')),
 ]);
 const sliceGet='sequence slice object %s %s %s';
 g.body(g.define(sliceGet,['data','kind','slice']),[
   g.call('attrfind %s %s',a('slice'),s('start')),push(v('ev')),
   g.call('attrfind %s %s',a('slice'),s('stop')),push(v('ev')),
   g.call('attrfind %s %s',a('slice'),s('step')),push(v('ev')),
   g.call(sliceApply,a('data'),a('kind'),g.item('IAttrVal',g.item('VStack',sub(g.len('VStack'),n(2)))),g.item('IAttrType',g.item('VStack',sub(g.len('VStack'),n(2)))),g.item('IAttrVal',g.item('VStack',sub(g.len('VStack'),n(1)))),g.item('IAttrType',g.item('VStack',sub(g.len('VStack'),n(1)))),g.item('IAttrVal',last('VStack')),g.item('IAttrType',last('VStack'))),drop(),drop(),drop(),
 ]);
 const isSlice=()=>and(eq(v('evtype'),s('O')),gt(g.block('data_itemnumoflist',{ITEM:g.rep(v('ev'))},g.gen.LISTF('SliceIds827')),n(0)));
 before('bcontro_rv96wyns',[g.branch(isSlice(),[g.call(sliceGet,v('xa'),v('xb'),v('ev')),stop()])]);
 before('bcontro_sgmu4gvw',[g.branch(isSlice(),[g.call(sliceGet,a('text'),s('S'),v('ev')),stop()])]);
 // Ordinary object indexing without __setitem__ must report the Python
 // error instead of the list implementation's generic diagnostic.
 before('bcontro_1er9hbjlw',[g.branch(eq(v('isRecT'),s('O')),[
   g.call('nameHas776FnName %s',join(g.item('InstCls',v('isRec')),s('.__setitem__'))),
   g.branch(eq(v('cs776found'),n(0)),[fail(join(join(s("TypeError: '"),g.item('InstCls',v('isRec'))),s("' object does not support item assignment"))),stop()]),
 ])]);
 // set.update accepts dictionary views, iterators and strings.
 after('bproced_aaeezkcjl',[g.branch(or(or(eq(v('evtype'),s('K')),eq(v('evtype'),s('V'))),eq(v('evtype'),s('I'))),[g.call('view826 %s %s',v('ev'),v('evtype'))]),
   g.branch(eq(v('evtype'),s('Y')),[g.call('drain827 %s',v('ev'))]),g.branch(eq(v('evtype'),s('D')),[g.call('dictkeys %s',v('ev'))]),g.branch(eq(v('evtype'),s('S')),[g.call('charsplit')])]);
 // Dictionary literals must keep the references of nested mutable
 // values, just as list literals do. dlast() must preserve them when
 // consolidating duplicate keys.
 before('bproced_46vuldyus',[g.set('valueRef827',n(0))]);
 after('bdatade_47c6c32l2',[g.branch(or(eq(v('dgb'),s('D')),eq(v('dgb'),s('L'))),[
   g.branch(isRef(v('valueRef827'),v('dga')),[
     g.set('dga',v('valueRef827')),g.branch(eq(v('dgb'),s('D')),[g.set('dgb',s('&'))],[g.set('dgb',s('!'))]),
   ],[
     g.call('packRef827 %s %s %s %s',add(v('dgcp'),n(1)),a('b'),v('dga'),v('dgb')),g.set('dga',v('ev')),g.set('dgb',v('evtype')),
   ]),
 ])]);
 before('bdatase_ft6vd3j35',[packCurrent()]);
 before('bdatase_fuglu9gd1',[packCurrent()]);
 before('bwr_ov8ekyksk',[packCurrent()]);
 // Slices/rebuilt lists preserve references of untouched elements.
 for(const id of ['bproced_4dtj63hqu','bproced_4dup4ie4v'])before(id,[packCurrent()]);
 // A comprehension target shadows an outer name rather than rebinding
 // its mutable object's reference. Associate references created while
 // evaluating that target with its own comprehension frame and owner.
 const compOwner='Comprehension reference owner',compScan='Comprehension reference scan';
 g.gen.addList('Interpreter',compOwner,[]);g.gen.addVar('Interpreter',compScan,0);
 after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(compOwner)]);
 const dropComp='drop temporary comprehension bindings %s';
 g.body(g.define(dropComp,['scope']),[
   g.set(compScan,g.len('RefKeys826')),
   until(lt(v(compScan),n(1)),[
     g.branch(g.contains(g.item('RefKeys826',v(compScan)),join(join(s('@comp:'),a('scope')),s('|'))),[
       g.del('RefKeys826',v(compScan)),g.del('RefIds826',v(compScan)),
     ]),g.change(compScan,-1),
   ]),
 ]);
 for(const id of ['bproced_b1jqaqu0v','bproced_b3nb5j6jf']){
   before(id,[g.add(compOwner,add(n(0),last('FrGen')))]);after(id,[g.call(dropComp,last('CompFrame827')),g.del(compOwner,s('last'))]);
 }
 before('bdatase_2mm7r5bb',[g.branch(and(gt(g.len(compOwner),n(0)),eq(last(compOwner),add(n(0),last('FrGen')))),[
   g.set(compScan,g.len('CompVar827')),
   until(or(lt(v(compScan),n(1)),lt(g.item('CompScope827',v(compScan)),last('CompFrame827'))),[
     g.branch(and(eq(g.item('CompScope827',v(compScan)),last('CompFrame827')),eq(g.item('CompVar827',v(compScan)),a('nm'))),[
       g.set('rKey826',join(join(join(s('@comp:'),last('CompFrame827')),s('|')),a('nm'))),g.set(compScan,n(0)),
     ],[g.change(compScan,-1)]),
   ]),
 ])]);
 return {removed:sweep(g.t)};
}};
