'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round7',apply(p){
 const g=new Graph(p,'report-repairs-round7'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),lt=(x,y)=>g.op('lt',x,y),add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),not=x=>g.block('operator_not',{OPERAND:[2,x]}),join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
 const tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i),last=l=>g.item(l,g.len(l)),stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),fail=x=>g.call('fail %s',s(x));
 const push=x=>g.add('VStack',x),drop=()=>g.del('VStack',s('last')),pop=x=>[g.set(x,last('VStack')),drop()];
 const repl=(l,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(l));
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent,id);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot,id);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]),after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 const guard=(id,cond)=>g.plug(id,'CONDITION',[2,and(cond,b[id].inputs.CONDITION[1])]);
 const until=(c,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,c]});g.sub(id,body);return id;};
 const result=(x,t)=>[g.set('ev',x),g.set('evtype',s(t)),g.set('evK',s(''))];
 // Variable-panel rendering is not an execution of Python's repr().
 // It must not enter user methods or overwrite a live receiver while
 // assigning an internal temporary/container containing objects.
 const preview='display preview only';g.gen.addVar('Interpreter',preview,0);
 for(const id of ['bproced_18yfre3oh7','bproced_18ycxtwoxg']){
   before(id,[push(v('found')),g.set(preview,n(1))]);after(id,[g.set(preview,n(0)),...pop('found')]);
 }
 after(g.proc('protected rendering callback %s %s %s %s'),[g.branch(eq(v(preview),n(1)),[...result(join(join(join(s('<'),g.item('InstCls',a('inst'))),s(' object #')),join(a('inst'),s('>'))),'S'),stop()])]);
 // Class registration removes the implicit instance parameter from the
 // positional binder, but it is still a frame-local lexical binding.
 // Record it in the lexical-local table used by closure cell resolution.
 const implicit='implicit lexical parameter';g.gen.addVar('Interpreter',implicit,'');
 before('bcontro_4xm35cd12',[g.set(implicit,s(''))]);
 before('bdatade_4xknf7b9a',[g.set(implicit,g.item('DefPar',n(1)))]);
 after('bdataad_qmj7ocwff',[g.branch(not(eq(v(implicit),s(''))),[g.add('FnLocN',v(implicit))])]);
 // Receiver lookup has already resolved the lexical self cell. Never
 // override it with the most recently active method's scratch register.
 for(const id of ['bcontro_bc14n0pyx','v5:Interpreter:440'])replace(id,[]);
 // Evaluate decorator expressions when encountered; apply their callable
 // values directly in reverse order, preserving each lexical activation.
 // Do not concatenate factory calls and the def into a synthetic string.
 const dl=['Decorator value','Decorator type','Decorator scope'];
 for(const l of dl){g.gen.addList('Interpreter',l,[]);after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(l)]);}
 const scope=()=>g.op('add',last('FrGen'),n(0));
 const apply='apply pending decorators %s %s';
 g.body(g.define(apply,['name','scope']),[
   until(or(eq(g.len(dl[0]),n(0)),not(eq(last(dl[2]),a('scope')))),[
     g.call('tokenize %s',a('name')),
     g.branch(eq(last(dl[1]),s('F')),[push(last(dl[0])),...dl.map(l=>g.del(l,s('last'))),g.call('invoke function value %s %s %s',last('VStack'),n(1),n(1)),drop()],
       [g.branch(eq(last(dl[1]),s('M')),[push(last(dl[0])),...dl.map(l=>g.del(l,s('last'))),g.call('callBound787 %s %s %s',last('VStack'),n(1),n(1)),drop()],
       [g.branch(eq(last(dl[1]),s('O')),[push(last(dl[0])),...dl.map(l=>g.del(l,s('last'))),g.call('callInstance822 %s %s %s',last('VStack'),n(1),n(1)),drop()],[...dl.map(l=>g.del(l,s('last'))),fail('TypeError: decorator is not callable')])])]),
     g.branch(not(eq(v('error'),s(''))),[stop()]),
     g.call('assign %s %s %s',a('name'),v('ev'),v('evtype')),
   ]),
 ]);
 g.sub('bcontro_tip9cmsy1',[
   g.call('evalCtx828 %s %s %s',n(2),v('count'),n(0)),
   g.branch(eq(v('error'),s('')),[g.add(dl[0],v('ev')),g.add(dl[1],v('evtype')),g.add(dl[2],scope())]),
   g.set('pending',n(1)),
 ]);
 g.plug('bcontro_tkd5e636r','CONDITION',[2,and(gt(g.len(dl[0]),n(0)),eq(last(dl[2]),scope()))]);
 g.sub('bcontro_tkd5e636r',[g.call(apply,tok(n(2)),scope())]);
 // A top-level generator clause owns any commas in its unpacking target.
 // Keep argument-comma scans from splitting a valid single generator arg.
 const forFlag='argument generator clause';g.gen.addVar('Interpreter',forFlag,0);
 after('bdatase_3ksj5j5kh',[g.set(forFlag,n(0))]);
 before('bcontro_3lek5gns7',[g.branch(and(eq(v('tqed'),n(0)),and(eq(v('tqeop'),s('for')),eq(v('tqeopK'),s('I')))),[stop()])]);
 for(const id of ['bcontro_3l3iss80c','bcontro_3l8znd5bi'])guard(id,not(eq(v('tqeopK'),s('S'))));
 after('bdatase_rb9r6wxnv',[g.set(forFlag,n(0))]);
 before('bcontro_maxlzvwe',[g.branch(and(eq(v('ed'),n(0)),and(eq(v('eop'),s('for')),eq(v('eopK'),s('I')))),[g.set(forFlag,n(1))])]);
 guard('bcontro_maxlzvwe',eq(v(forFlag),n(0)));
 for(const id of ['bcontro_lxdmfzt3','bcontro_m2ez9bsh','bcontro_rb0ctttuf','bcontro_rb8682k0t'])guard(id,not(eq(v('eopK'),s('S'))));
 // listlen can use the same scratch register as a tuple loop target.
 // Capture the target as a stable argument and read the logical LoopName.
 before('bproced_76zhrhof5',[push(v('fnames'))]);after('bproced_76zhrhof5',pop('fnames'));
 g.plug('bproced_776qpgywj',JSON.parse(b['bproced_776qpgywj'].mutation.argumentids)[0],g.rep(last('LoopName')));
 before('bproced_16paxo97k',[push(v('name'))]);after('bproced_16paxo97k',pop('name'));
 // max/min key= accept the same dictionary view types as iter/list.
 before('bcontro_jwiyecif3',[g.branch(or(or(eq(v('evtype'),s('K')),eq(v('evtype'),s('V'))),eq(v('evtype'),s('I'))),[g.call('view826 %s %s',v('ev'),v('evtype'))])]);
 // Explicit object.__setattr__ supports frozen wrappers using the ordinary
 // raw attribute machinery without invoking their overriding setter.
 const rawSet='builtin object setattr %s';
 g.body(g.define(rawSet,['args']),[
   g.call('listlen %s',a('args')),g.branch(not(eq(v('ev'),n(3))),[fail('TypeError: object.__setattr__ takes exactly 3 arguments'),stop()]),
   g.call('listitem %s %s',a('args'),n(1)),g.branch(not(eq(v('evtype'),s('O'))),[fail('TypeError: object.__setattr__ requires an instance'),stop()]),push(v('ev')),
   g.call('listitem %s %s',a('args'),n(2)),g.branch(not(eq(v('evtype'),s('S'))),[drop(),fail('TypeError: attribute name must be string'),stop()]),push(v('ev')),
   g.call('listitem %s %s',a('args'),n(3)),g.call('aset %s %s %s %s',g.item('VStack',sub(g.len('VStack'),n(1))),last('VStack'),v('evtype'),v('ev')),drop(),drop(),...result(s(''),'Z'),
 ]);
 after(g.proc('evalCtx828 %s %s %s'),[g.branch(and(eq(tok(a('lo')),s('object')),and(eq(tok(add(a('lo'),n(1))),s('.')),and(eq(tok(add(a('lo'),n(2))),s('__setattr__')),and(eq(tok(add(a('lo'),n(3))),s('(')),eq(tok(a('hi')),s(')')))))),[
   g.call('callEnd830 %s %s',add(a('lo'),n(3)),a('hi')),g.branch(eq(v('scanEnd830'),a('hi')),[g.call('lookup %s',s('object')),g.branch(eq(v('found'),n(0)),[g.call('ex232args %s %s',add(a('lo'),n(4)),sub(a('hi'),n(1))),g.branch(eq(v('error'),s('')),[g.call(rawSet,v('ev'))]),stop()])]),
 ])]);
 // A trailing comma has no final element.  The old list literal path
 // pushed a saved parser frame even when there was no final expression,
 // leaking arbitrary values into its caller's argument/loop stacks.
 const litStart='bdataad_4ee46xncs',litEnd='bcontro_nqocy3up1',litParent=b[litStart].parent;
 const litChain=g.chain(litStart),litAt=litChain.indexOf(litEnd);assert(litAt>0);
 const litSaved=litChain.slice(0,litAt),litTail=litChain.slice(litAt+1),litBody=g.chain(b[litEnd].inputs.SUBSTACK[1]);
 assert.equal(b[litParent].next,litStart);g.body(litParent,[litEnd,...litTail]);g.sub(litEnd,[...litSaved,...litBody]);
 // Object slicing supplies a genuine slice value to __getitem__.
 after(g.proc('evalCtx828 %s %s %s'),[g.branch(and(eq(a('lo'),a('hi')),and(eq(kind(a('lo')),s('I')),eq(tok(a('lo')),s('slice')))),[g.call('lookup %s',s('slice')),g.branch(eq(v('found'),n(0)),[...result(s('slice'),'C'),stop()])])]);
 after(g.proc('isname'),[g.branch(and(eq(v('p2n'),s('slice')),and(eq(v('p2t'),s('O')),gt(g.block('data_itemnumoflist',{ITEM:g.rep(v('p2v'))},g.gen.LISTF('SliceIds827')),n(0)))),[g.set('p2r',n(1)),stop()])]);
 // Resolve class-valued variables (e.g. classmethod's cls) as callables,
 // and accept class namespaces as compound attribute assignment targets.
 after('bwr_obzhvsfr7',[g.branch(and(gt(v('found'),n(0)),and(eq(g.item('Types',v('found')),s('C')),not(eq(g.item('Values',v('found')),a('fn'))))),[g.call('dispatch callable %s %s %s %s',g.item('Values',v('found')),a('lo'),a('hi'),a('fast')),stop()])]);
 after('bproced_24disl8vp',[g.branch(and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('C'))),[g.set('callable',n(1))])]);
 before('bcontro_hwbg2hw9d',[g.branch(eq(v('evtype'),s('C')),[g.call('aset %s %s %s %s',v('ev'),v('w7nm'),v('w7t'),v('w7v')),g.call('path leave'),stop()])]);
 // Function attributes are first-class callable values, not instance
 // methods.  Keep the function identity when invoking a stored lambda.
 const invoke='invoke callable value %s %s %s %s';
 g.body(g.define(invoke,['value','type','lo','hi']),[
   g.branch(eq(a('type'),s('F')),[g.call('invoke function value %s %s %s',a('value'),a('lo'),a('hi')),stop()]),
   g.branch(eq(a('type'),s('M')),[g.call('callBound787 %s %s %s',a('value'),a('lo'),a('hi')),stop()]),
   g.branch(eq(a('type'),s('O')),[g.call('callInstance822 %s %s %s',a('value'),a('lo'),a('hi')),stop()]),
   g.branch(eq(a('type'),s('C')),[g.call('dispatch callable %s %s %s %s',a('value'),a('lo'),a('hi'),n(0)),stop()]),
   fail('TypeError: object is not callable'),
 ]);
 for(const id of ['bcontro_1aaal3ess','v5:Interpreter:638'])before(id,[g.branch(eq(v('xb'),s('F')),[g.call('function attribute read %s %s',v('xa'),tok(add(a('lo'),n(2)))),g.branch(eq(v('error'),s('')),[g.call(invoke,v('ev'),v('evtype'),add(a('lo'),n(4)),sub(a('hi'),n(1)))]),stop()])]);
 // dict() consumes a lazy iterator of pairs just as it consumes a list.
 before('bwr_otc4n6aen',[g.branch(and(eq(a('fn'),s('dict')),eq(v('evtype'),s('Y'))),[g.call('drain827 %s',v('ev'))])]);
 // A print call in a lambda or other expression uses the same statement
 // implementation, with an isolated tokenized source range and None result.
 const printExpr='print expression %s %s %s %s';
 const pi='expression print token',ps='expression print text';for(const x of [pi,ps])g.gen.addVar('Interpreter',x,0);
 g.body(g.define(printExpr,['lo','hi','line','source']),[
   g.set(pi,a('lo')),g.set(ps,s('')),
   until(gt(v(pi),a('hi')),[g.call('srcTok263 %s',v(pi)),g.set(ps,join(join(v(ps),v('ev')),s(' '))),g.change(pi,1)]),
   repl('Src267',a('line'),v(ps)),g.call('tokenize %s',v(ps)),g.set('count',g.len('Tok')),
   g.branch(eq(v('count'),n(3)),[g.call('log %s',s(''))],[g.call('printargs')]),
   repl('Src267',a('line'),a('source')),g.set('pc',a('line')),g.call('tokenize %s',a('source')),g.set('count',g.len('Tok')),...result(s(''),'Z'),
 ]);
 after(g.proc('evalCtx828 %s %s %s'),[g.branch(and(eq(tok(a('lo')),s('print')),and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('(')),eq(tok(a('hi')),s(')'))))),[
   g.call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),g.branch(eq(v('scanEnd830'),a('hi')),[g.call('lookup %s',s('print')),g.branch(eq(v('found'),n(0)),[g.call(printExpr,a('lo'),a('hi'),v('pc'),g.item('Src267',v('pc'))),stop()])]),
 ])]);
 // A sole generator expression with tuple targets is not a multi-arg
 // call, even though the target has commas.  Use the existing comprehension
 // evaluator for eager consumers, then feed its values to that builtin.
 const genScan='generator argument scan %s %s';const gs='generator argument index',gd='generator argument depth',gf='generator argument detected',gc='generator argument comma';
 for(const x of [gs,gd,gf,gc])g.gen.addVar('Interpreter',x,0);
 g.body(g.define(genScan,['lo','hi']),[
   g.set(gs,a('lo')),g.set(gd,n(0)),g.set(gf,n(0)),g.set(gc,n(0)),
   until(or(gt(v(gs),a('hi')),gt(v(gf),n(1))),[
     g.branch(not(eq(kind(v(gs)),s('S'))),[
       g.branch(g.contains(s('([{'),tok(v(gs))),[g.change(gd,1)],[g.branch(g.contains(s(')]}'),tok(v(gs))),[g.change(gd,-1)],[g.branch(eq(v(gd),n(0)),[
         g.branch(eq(tok(v(gs)),s(',')),[g.branch(eq(v(gf),n(1)),[g.set(gf,n(2))],[g.set(gc,n(1))])]),
         g.branch(and(eq(tok(v(gs)),s('in')),eq(v(gf),n(1))),[g.set(gf,n(3))]),
         g.branch(and(eq(tok(v(gs)),s('for')),eq(v(gc),n(0))),[g.set(gf,n(1))]),
       ])])]),
     ]),g.change(gs,1),
   ]),
 ]);
 const eager='eager generator argument %s %s %s';
 g.body(g.define(eager,['fn','lo','hi']),[
   g.call('complist %s %s',a('lo'),a('hi')),g.branch(not(eq(v('error'),s(''))),[stop()]),
   g.call('assign %s %s %s',s('__r7gen'),v('ev'),s('L')),g.call('tokenize %s',s('__r7gen')),
   g.call('dispatch callable %s %s %s %s',a('fn'),n(1),n(1),n(0)),
   push(v('ev')),push(v('evtype')),push(v('evK')),g.call('egDrop764 %s',s('__r7gen')),...pop('evK'),...pop('evtype'),...pop('ev'),g.call('tokenize %s',g.item('Src267',v('pc'))),
 ]);
 const eagerName=()=>['sum','list','tuple','min','max','set'].map(x=>eq(tok(a('lo')),s(x))).reduce(or);
 after(g.proc('evalCtx828 %s %s %s'),[g.branch(and(eagerName(),and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('(')),eq(tok(a('hi')),s(')'))))),[
   g.call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),g.branch(eq(v('scanEnd830'),a('hi')),[g.call('lookup %s',tok(a('lo'))),g.branch(eq(v('found'),n(0)),[g.call(genScan,add(a('lo'),n(2)),sub(a('hi'),n(1))),g.branch(eq(v(gf),n(2)),[g.call(eager,tok(a('lo')),add(a('lo'),n(2)),sub(a('hi'),n(1))),stop()])])]),
 ])]);
 // The actual lexical receiver was restored above; reinstalling the
 // most recent method register here corrupts an enclosing closure cell.
 for(const id of ['bcontro_26x6wgr12','bcontro_27fmf65bw','bcontro_26fh1zrmy'])replace(id,[]);
 // Comparison of nested sequences must keep the containing comparison's
 // index and bounds, not the inner sequence's scratch values.
 before('bproced_d0a4oobi3',['lci','lcn','lcm'].map(k=>push(v(k))));
 after('bproced_d0a4oobi3',['lcm','lcn','lci'].flatMap(pop));
 // A transient valueRef from another expression must never turn a
 // different iterable's snapshot into that object's live iterator.
 guard('bcontro_1h7w14p5o',eq(g.item('RefData826',a('ref')),a('val')));
 // Share mutable function attributes with the lexical binding used to
 // initialize them. Attribute rebinding remains an independent operation.
 const fnAttrWrite='function attribute assign shared %s %s %s %s %s';
 g.body(g.define(fnAttrWrite,['owner','name','value','type','source']),[
   g.branch(and(or(eq(a('type'),s('L')),eq(a('type'),s('D'))),not(eq(a('source'),s('')))),[
     g.call('refGet826 %s %s %s',a('source'),a('value'),g.len('FrGen')),
     push(v('rId826')),g.call('bindRef827 %s %s',a('source'),last('VStack')),
     g.set('p8mut',n(0)),g.call('aset %s %s %s %s',a('owner'),a('name'),a('type'),a('value')),
     g.call('attrfind %s %s',a('owner'),a('name')),g.add('AttrSlot827',v('ev')),g.add('AttrRef827',last('VStack')),drop(),stop(),
   ]),
   g.call('aset %s %s %s %s',a('owner'),a('name'),a('type'),a('value')),
 ]);
 replace('bproced_nc121tq7',[g.branch(and(eq(v('count'),n(5)),eq(kind(n(5)),s('I'))),[
   g.call(fnAttrWrite,join(s('@function:'),v('iid')),v('name'),v('ev'),v('evtype'),tok(n(5))),
 ],[g.call('aset %s %s %s %s',join(s('@function:'),v('iid')),v('name'),v('evtype'),v('ev'))])]);
 before('bdatase_mu3zmytj',[g.branch(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))),[
   g.call('attrRef827 %s %s',v('ev'),g.item('IAttrVal',v('ev'))),g.set('evK',s('')),stop(),
 ])]);
 // list.remove uses Python equality, including a user-defined __eq__.
 const removeSaved=['xa','lneed','lnt','lsn','lsix','lres','lsbv','lsbt','lswap'];
 for(const id of ['bcontro_wthx5lq0','v5:Interpreter:2007'])after(id,[
   g.branch(and(eq(v('lswap'),n(0)),or(eq(v('lsbt'),s('O')),eq(v('lnt'),s('O')))),[
     ...removeSaved.map(k=>push(v(k))),g.call('objEq830 %s %s %s %s',v('lsbv'),v('lsbt'),v('lneed'),v('lnt')),
     ...removeSaved.slice().reverse().flatMap(pop),g.set('lswap',v('hEq830')),
   ]),
 ]);
 // Exception handler class names can be lexical class or tuple aliases.
 // Resolve at handling time, never at function definition time.
 const excAlias='resolve exception alias %s';
 const ei='exception alias index',en='exception alias count',et='exception alias tuple',es='exception alias names';
 for(const x of [ei,en,et,es])g.gen.addVar('Interpreter',x,0);
 g.body(g.define(excAlias,['name']),[
   g.set(es,a('name')),g.branch(or(eq(a('name'),s('')),g.contains(a('name'),s(','))),[stop()]),
   g.call('lookup %s',a('name')),g.branch(eq(v('found'),n(0)),[stop()]),
   g.branch(eq(g.item('Types',v('found')),s('C')),[g.set(es,g.item('Values',v('found'))),stop()]),
   g.branch(not(eq(g.item('Types',v('found')),s('T'))),[stop()]),
   g.set(et,g.item('Values',v('found'))),g.call('listlen %s',v(et)),g.set(en,v('ev')),g.set(ei,n(1)),g.branch(eq(v(en),n(0)),[stop()]),g.set(es,s('')),
   until(gt(v(ei),v(en)),[
     g.call('listitem %s %s',v(et),v(ei)),g.branch(not(eq(v('evtype'),s('C'))),[g.set(es,a('name')),stop()]),
     g.branch(gt(v(ei),n(1)),[g.set(es,join(v(es),s(',')))]),g.set(es,join(v(es),v('ev'))),g.change(ei,1),
   ]),
 ]);
 before('bdatase_4ovj8xpzg',[g.call(excAlias,v('tnm')),g.set('tnm',v(es)),g.set('c3nm',v(es))]);
 before('bproced_daj6q4bcw',[g.call(excAlias,v('c3nm')),g.set('c3nm',v(es))]);
 after('IVYA[Yk.LVZTKW|OE`[p',[g.set(preview,n(0))]);
 return {removed:sweep(g.t)};
}};
