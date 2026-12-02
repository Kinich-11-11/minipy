'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-next',apply(p){
 const g=new Graph(p,'report-repairs-next'),b=g.b;
 const eq=(a,z)=>g.op('equals',a,z),gt=(a,z)=>g.op('gt',a,z),lt=(a,z)=>g.op('lt',a,z),
  and=(a,z)=>g.block('operator_and',{OPERAND1:[2,a],OPERAND2:[2,z]}),or=(a,z)=>g.block('operator_or',{OPERAND1:[2,a],OPERAND2:[2,z]}),not=a=>g.block('operator_not',{OPERAND:[2,a]}),
  add=(a,z)=>g.op('add',a,z),sub=(a,z)=>g.op('subtract',a,z),join=(a,z)=>g.block('operator_join',{STRING1:g.rep(a),STRING2:g.rep(z)}),
  len=x=>g.block('operator_length',{STRING:g.rep(x)}),letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)}),
  floor=x=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:['floor',null]}),
  stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]}),
  fail=s=>g.call('fail %s',g.text(s)),
  push=x=>g.add('VStack',x),pop=n=>[g.set(n,g.item('VStack',g.len('VStack'))),g.del('VStack',g.text('last'))],
  var_=n=>g.v(n), num=n=>g.num(n),txt=s=>g.text(s), tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i),
  repl=(n,i,v)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(v)},g.gen.LISTF(n));
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]);
 const after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 // A comment within implicit line continuation ends only the physical line,
 // not the whole growing logical expression. Remove it before concatenating.
 before('bdatase_42ndrbwmu',[g.branch(gt(var_('xgd'),num(0)),[
   g.call('substr %s %s %s',var_('xgc'),num(1),sub(var_('xgk'),num(1))),g.set('xgc',var_('ev')),
 ])]);
 // The assignment target boundary is caller state. A constructor or generator
 // on the RHS can execute another assignment and overwrite w5eq.
 before('bproced_hzhi62mf4',[push(var_('w5eq'))]);
 after('bproced_hzhi62mf4',pop('w5eq'));
 // A tuple's slot cannot be assigned. Internal copy-back of a mutable child
 // (e.g. t[0].append(...)) is distinct from assigning a tuple item itself.
 before('bproced_spseu93kr',[g.branch(eq(var_('p8mut'),num(0)),[fail("TypeError: 'tuple' object does not support item assignment"),g.call('path leave'),stop()])]);
 after('bdatase_1en0gk0i3',[g.branch(eq(var_('isRecT'),txt('T')),[fail("TypeError: 'tuple' object does not support item assignment"),stop()])]);
 // Latin-1 is represented exactly, including control bytes. Keep these bytes
 // in a variable (as for the existing Unicode lookup tables), not block XML.
 // Scratch's SB3 decoder removes backspace from serialized strings. Use a
 // reserved internal character for that single value, without shifting the
 // rest of the code table. The remaining 255 codes have their exact values.
 g.gen.addVar('Interpreter','chr Latin-1',Array.from({length:256},(_,i)=>String.fromCharCode(i===8?0xe008:i)).join(''));
 const chr='bwr_p7fafhyzo';
 g.sub(chr,[
   g.branch(or(not(or(eq(var_('evtype'),txt('N')),eq(var_('evtype'),txt('J')))),not(eq(var_('ev'),floor(var_('ev'))))),[fail('TypeError: chr() requires an integer'),stop()]),
   g.branch(or(lt(var_('ev'),num(0)),gt(var_('ev'),num(255))),[fail('ValueError: chr() arg not in supported Latin-1 range(256)'),stop()]),
   g.set('ev',letter(add(var_('ev'),num(1)),var_('chr Latin-1'))),g.set('evK',txt('')),g.set('evtype',txt('S')),g.set('pending',num(1)),
 ]);
 const ord=g.proc('uOrd829 %s %s');after(ord,[g.branch(and(eq(g.arg('kind'),txt('S')),eq(g.arg('text'),txt('\ue008'))),[g.set('ev',num(8)),g.set('evtype',txt('N')),g.set('evK',txt('')),stop()])]);
 // Evaluating the iterable can enter any number of nested loops. Keep the
 // enclosing loop's target name/pattern until the iterator is returned.
 before('bproced_76kcb15qw',[push(var_('fnames'))]);after('bproced_76kcb15qw',pop('fnames'));
 before('bproced_ff0r41qx',[push(var_('name'))]);after('bproced_ff0r41qx',pop('name'));
 // Protect recursive formatting. Nested calls evaluate their own format
 // argument lists, so snapshot the outer binding and scanner state.
 const fr=['fwrec','fwpos','fwseen','fwname','sfcut','sfk','sfdep'];
 const fvars=['FmtV','FmtT','FmtK'];
 for(const l of fvars)g.gen.addList('Interpreter','Saved '+l,[]);
 g.gen.addVar('Interpreter','fmt save index',0);
 const saveFmt=[];
 for(const n of fr)saveFmt.push(push(var_(n)));
 for(const n of fvars)saveFmt.push(push(g.len(n)),g.set('fmt save index',num(1)),g.repeat(g.len(n),[g.add('Saved '+n,g.item(n,var_('fmt save index'))),g.change('fmt save index',1)]));
 const restoreFmt=[];
 for(const n of [...fvars].reverse())restoreFmt.push(g.clear(n),g.set('fmt save index',g.item('VStack',g.len('VStack'))),g.del('VStack',txt('last')),g.repeat(var_('fmt save index'),[
   g.block('data_insertatlist',{INDEX:num(1),ITEM:g.rep(g.item('Saved '+n,g.len('Saved '+n)))},g.gen.LISTF(n)),g.del('Saved '+n,txt('last')),
 ]));
 for(const n of [...fr].reverse())restoreFmt.push(...pop(n));
 const formatEval='evaluate format argument %s %s';
 g.body(g.define(formatEval,['lo','hi']),[...saveFmt,g.call('evalCtx828 %s %s %s',g.arg('lo'),g.arg('hi'),num(0)),...restoreFmt]);
 replace('bproced_el44heoo9',[g.call(formatEval,g.arg('flo'),g.arg('fhi'))]);
 replace('bproced_ekqc8a13v',[g.call(formatEval,add(var_('fweq'),num(1)),g.arg('fhi'))]);
 // Quoted punctuation is content, not syntax, when counting nesting.
 for(const [id,k] of [['bcontro_ejhk72wcz','fwqK'],['bcontro_ejmqyhlh7','fwqK'],['bcontro_ejtp4i9gc','fwqK'],['bcontro_enkkf3z5l','sfqK'],['v5:Interpreter:690','sfqK'],['v5:Interpreter:697','sfqK']])g.plug(id,'CONDITION',[2,and(not(eq(var_(k),txt('S'))),b[id].inputs.CONDITION[1])]);
 // Method receivers can be results of another call. Materialize the result in
 // a synthetic token even when the receiver is not itself an assignable path.
 const rec='__recv', dot=()=>sub(g.arg('mdot'),num(1));
 g.sub('bcontro_hybp0v2qm',[
   push(tok(dot())),push(kind(dot())),
   g.call('assign %s %s %s',txt(rec),var_('mcval'),var_('mctype')),
   repl('Tok',dot(),txt(rec)),repl('Kind',dot(),txt('I')),
   g.set('mcpre',num(1)),g.call('methodcall %s %s',dot(),g.arg('hi')),g.set('mcpre',num(0)),
   push(var_('ev')),push(var_('evtype')),push(var_('evK')),push(var_('valueRef827')),
   g.branch(gt(g.item('RecvRef827',g.len('RecvRef827')),num(0)),[
     g.call('lookup %s',txt(rec)),
     g.branch(and(gt(var_('found'),num(0)),or(eq(g.item('Types',var_('found')),txt('L')),eq(g.item('Types',var_('found')),txt('D')))),[
       repl('RefData826',g.item('RecvRef827',g.len('RecvRef827')),g.item('Values',var_('found'))),
     ]),
   ]),...pop('valueRef827'),...pop('evK'),...pop('evtype'),...pop('ev'),
   repl('Kind',dot(),g.item('VStack',g.len('VStack'))),g.del('VStack',txt('last')),
   repl('Tok',dot(),g.item('VStack',g.len('VStack'))),g.del('VStack',txt('last')),
 ],'SUBSTACK2');
 // Read-only virtual files belong to the Scratch project, not the host.
 // Paths are explicit data lists, so missing paths are a real filesystem
 // error rather than an undefined builtin or a fabricated host-file result.
 for(const n of ['Virtual file paths','Virtual file contents'])g.gen.addList('Interpreter',n,[]);
 const itemnum=(n,value)=>g.block('data_itemnumoflist',{ITEM:g.rep(value)},g.gen.LISTF(n));
 const vfsFind='virtual file find %s';g.gen.addVar('Interpreter','virtual file index',0);g.gen.addVar('Interpreter','virtual file scan',0);
 g.body(g.define(vfsFind,['path']),[g.set('virtual file index',num(0)),g.set('virtual file scan',num(1)),g.repeat(g.len('Virtual file paths'),[
   g.call('nameEq776 %s %s',g.item('Virtual file paths',var_('virtual file scan')),g.arg('path')),
   g.branch(eq(var_('cs776ok'),num(1)),[g.set('virtual file index',var_('virtual file scan')),stop()]),g.change('virtual file scan',1),
 ])]);
 const open='virtual open %s %s';g.gen.addVar('Interpreter','virtual file path',0);g.gen.addVar('Interpreter','virtual file mode',0);
 const vfsOpt='virtual open option %s %s',vfsOpts='virtual open options %s %s';
 g.body(g.define(vfsOpt,['lo','hi']),[
   g.branch(and(eq(tok(g.arg('lo')),txt('encoding')),eq(tok(add(g.arg('lo'),num(1))),txt('='))),[
     g.call('evalCtx828 %s %s %s',add(g.arg('lo'),num(2)),g.arg('hi'),num(0)),
     g.branch(not(or(eq(var_('ev'),txt('utf-8')),eq(var_('ev'),txt('utf8')))),[fail('NotImplementedError: virtual files support UTF-8 text only')]),stop(),
   ]),
   g.branch(and(eq(tok(g.arg('lo')),txt('mode')),eq(tok(add(g.arg('lo'),num(1))),txt('='))),[g.call('evalCtx828 %s %s %s',add(g.arg('lo'),num(2)),g.arg('hi'),num(0))],[g.call('evalCtx828 %s %s %s',g.arg('lo'),g.arg('hi'),num(0))]),
   g.branch(eq(var_('error'),txt('')),[g.branch(not(and(eq(var_('evtype'),txt('S')),or(eq(var_('ev'),txt('r')),eq(var_('ev'),txt('rt'))))),[fail('NotImplementedError: virtual files are read-only text files')])]),
 ]);
 const vo=g.define(vfsOpts,['lo','hi']);
 g.body(vo,[g.branch(not(gt(g.arg('lo'),g.arg('hi'))),[
   g.call('hascomma %s %s',g.arg('lo'),g.arg('hi')),
   g.branch(eq(var_('tqhcm'),num(1)),[push(var_('tqcpz')),g.call(vfsOpt,g.arg('lo'),sub(var_('tqcpz'),num(1))),...pop('tqcpz'),g.branch(eq(var_('error'),txt('')),[g.call(vfsOpts,add(var_('tqcpz'),num(1)),g.arg('hi'))])],[g.call(vfsOpt,g.arg('lo'),g.arg('hi'))]),
 ])]);
 g.body(g.define(open,['lo','hi']),[
   g.branch(gt(g.arg('lo'),g.arg('hi')),[fail("TypeError: open() missing required argument 'file' (pos 1)"),stop()]),
   g.call('hascomma %s %s',g.arg('lo'),g.arg('hi')),
   g.branch(eq(var_('tqhcm'),num(1)),[push(var_('tqcpz')),g.call('evalCtx828 %s %s %s',g.arg('lo'),sub(var_('tqcpz'),num(1)),num(0)),...pop('tqcpz')],[g.call('evalCtx828 %s %s %s',g.arg('lo'),g.arg('hi'),num(0)),g.set('tqcpz',g.arg('hi'))]),
   g.branch(not(eq(var_('error'),txt(''))),[stop()]),
   g.branch(not(eq(var_('evtype'),txt('S'))),[fail('TypeError: expected str file path'),stop()]),
   g.set('virtual file path',var_('ev')),g.set('virtual file mode',txt('r')),
   g.branch(lt(var_('tqcpz'),g.arg('hi')), [
     push(var_('virtual file path')),g.call(vfsOpts,add(var_('tqcpz'),num(1)),g.arg('hi')),...pop('virtual file path'),
   ]),
   g.branch(not(eq(var_('error'),txt(''))),[stop()]),
   g.call(vfsFind,var_('virtual file path')),
   g.branch(eq(var_('virtual file index'),num(0)),[
     g.call('reprval %s %s',var_('virtual file path'),txt('S')),
     g.call('fail %s',join(txt('FileNotFoundError: [Errno 2] No such file or directory: '),var_('ev'))),stop(),
   ]),
   g.add('InstCls',txt('__MiniPyReadFile')),g.call('aset %s %s %s %s',g.len('InstCls'),txt('data'),txt('S'),g.item('Virtual file contents',var_('virtual file index'))),
   g.set('ev',g.len('InstCls')),g.set('evtype',txt('O')),g.set('evK',txt('')),
 ]);
 before('bproced_a9gckjqv',[g.branch(eq(g.arg('fn'),txt('open')),[g.call(open,g.arg('lo'),g.arg('hi')),stop()])]);
 // Native read-only file protocol (text data from the project lists).
 const filemeth='virtual file method %s %s %s %s';
 g.body(g.define(filemeth,['id','method','lo','hi']),[
   g.branch(eq(g.arg('method'),txt('__enter__')),[g.set('ev',g.arg('id')),g.set('evtype',txt('O')),g.set('evK',txt('')),stop()]),
   g.branch(or(eq(g.arg('method'),txt('close')),eq(g.arg('method'),txt('__exit__'))),[g.call('aset %s %s %s %s',g.arg('id'),txt('closed'),txt('B'),num(1)),g.set('ev',txt('')),g.set('evtype',txt('Z')),g.set('evK',txt('')),stop()]),
   g.branch(eq(g.arg('method'),txt('read')),[
     g.call('attrfind %s %s',g.arg('id'),txt('closed')),g.branch(gt(var_('ev'),num(0)),[fail('ValueError: I/O operation on closed file.'),stop()]),
     g.branch(not(gt(g.arg('lo'),g.arg('hi'))),[fail('NotImplementedError: virtual file read size'),stop()]),
     g.call('attrfind %s %s',g.arg('id'),txt('data')),g.set('ev',g.item('IAttrVal',var_('ev'))),g.set('evtype',txt('S')),g.set('evK',txt('')),
     push(var_('ev')),g.call('aset %s %s %s %s',g.arg('id'),txt('data'),txt('S'),txt('')),...pop('ev'),g.set('evtype',txt('S')),stop(),
   ]),fail('AttributeError: unsupported virtual file method'),
 ]);
 after(g.proc('callmeth %s %s %s %s'),[g.branch(eq(g.item('InstCls',g.arg('inst')),txt('__MiniPyReadFile')),[g.call(filemeth,g.arg('inst'),g.arg('meth'),g.arg('lo'),g.arg('hi')),stop()])]);
 const withGate='bcontro_17xcmty8zi';g.plug(withGate,'CONDITION',[2,and(not(eq(g.item('InstCls',g.arg('mgr')),txt('__MiniPyReadFile'))),b[withGate].inputs.CONDITION[1])]);
 // Support the small read-only portions of os.path and sys.stdout in the
 // Scratch environment. Preserve normal imports and stream buffering.
 for(const id of ['bcontro_2nkrcmhsw','bcontro_8ey3lj29m'])g.plug(id,'CONDITION',[2,and(not(or(eq(tok(num(2)),txt('os')),eq(tok(num(2)),txt('sys')))),b[id].inputs.CONDITION[1])]);
 const stdout='virtual stdout write %s';g.gen.addVar('Interpreter','stdout index',0);g.gen.addVar('Interpreter','stdout char',0);
 g.body(g.define(stdout,['text']),[
   g.set('stdout index',num(1)),g.repeat(len(g.arg('text')),[
     g.set('stdout char',letter(var_('stdout index'),g.arg('text'))),
     g.branch(or(eq(var_('stdout char'),txt('\n')),eq(var_('stdout char'),var_('literal: carriage return'))),[
       g.branch(or(eq(var_('stdout char'),txt('\n')),not(eq(var_('pmbuf'),txt('')))),[g.call('log %s',var_('pmbuf')),g.set('pmbuf',txt(''))]),
     ],[g.set('pmbuf',join(var_('pmbuf'),var_('stdout char')))]),g.change('stdout index',1),
   ]),g.set('ev',len(g.arg('text'))),g.set('evtype',txt('N')),g.set('evK',txt('')),
 ]);
 const off=n=>tok(add(g.arg('lo'),num(n))),mod=()=>g.item('ModC',itemnum('ModS',tok(g.arg('lo'))));
 const moduleCall=(module,ns,method)=>and(and(eq(mod(),txt(module)),eq(off(1),txt('.'))),and(and(eq(off(2),txt(ns)),eq(off(3),txt('.'))),and(and(eq(off(4),txt(method)),eq(off(5),txt('('))),eq(tok(g.arg('hi')),txt(')')))));
 after(g.proc('evalCtx828 %s %s %s'),[
   g.branch(and(and(eq(off(0),txt('open')),eq(off(1),txt('('))),eq(tok(g.arg('hi')),txt(')'))),[
     g.call('callEnd830 %s %s',add(g.arg('lo'),num(1)),g.arg('hi')),
     g.branch(eq(var_('scanEnd830'),g.arg('hi')),[g.call('lookup %s',txt('open')),g.branch(eq(var_('found'),num(0)),[g.call(open,add(g.arg('lo'),num(2)),sub(g.arg('hi'),num(1))),stop()])]),
   ]),
   g.branch(moduleCall('os','path','exists'),[
     g.call('callEnd830 %s %s',add(g.arg('lo'),num(5)),g.arg('hi')),
     g.branch(eq(var_('scanEnd830'),g.arg('hi')),[g.call('evalCtx828 %s %s %s',add(g.arg('lo'),num(6)),sub(g.arg('hi'),num(1)),num(0)),
       g.branch(eq(var_('error'),txt('')),[g.call(vfsFind,var_('ev')),g.set('ev',num(0)),g.branch(gt(var_('virtual file index'),num(0)),[g.set('ev',num(1))]),g.set('evtype',txt('B')),g.set('evK',txt(''))]),stop()]),
   ]),
   g.branch(moduleCall('sys','stdout','write'),[
     g.call('callEnd830 %s %s',add(g.arg('lo'),num(5)),g.arg('hi')),
     g.branch(eq(var_('scanEnd830'),g.arg('hi')),[g.call('evalCtx828 %s %s %s',add(g.arg('lo'),num(6)),sub(g.arg('hi'),num(1)),num(0)),
       g.branch(eq(var_('error'),txt('')),[g.branch(eq(var_('evtype'),txt('S')),[g.call(stdout,var_('ev'))],[fail('TypeError: write() argument must be str')])]),stop()]),
   ]),
   g.branch(and(moduleCall('sys','stdout','flush'),eq(g.arg('hi'),add(g.arg('lo'),num(6)))),[g.set('ev',txt('')),g.set('evtype',txt('Z')),g.set('evK',txt('')),stop()]),
 ]);
 // Function objects have their own attribute namespace keyed by function id.
 const fnId=x=>join(txt('@function:'),x), fnAttr='function attribute read %s %s';
 for(const n of ['code param index','code param count','code param stop'])g.gen.addVar('Interpreter',n,0);
 const fnCode='function code metadata %s';
 g.body(g.define(fnCode,['id']),[
   g.set('code param index',g.item('FnPO',g.arg('id'))),g.set('code param count',num(0)),g.set('code param stop',num(0)),
   g.repeat(g.item('FnPN',g.arg('id')),[
     g.branch(eq(letter(num(1),g.item('FnPar',var_('code param index'))),txt('*')),[g.set('code param stop',num(1))]),
     g.branch(and(eq(var_('code param stop'),num(0)),not(eq(g.item('FnPar',var_('code param index')),txt('/')))),[g.change('code param count',1)]),g.change('code param index',1),
   ]),
   g.add('InstCls',txt('code')),g.call('aset %s %s %s %s',g.len('InstCls'),txt('co_argcount'),txt('N'),var_('code param count')),
   g.set('ev',g.len('InstCls')),g.set('evtype',txt('O')),g.set('evK',txt('')),
 ]);
 g.body(g.define(fnAttr,['id','name']),[
   g.branch(eq(g.arg('name'),txt('__name__')),[g.set('ev',g.item('FnName',g.arg('id'))),g.set('evtype',txt('S')),g.set('evK',txt('')),stop()]),
   g.branch(eq(g.arg('name'),txt('__code__')),[g.call(fnCode,g.arg('id')),stop()]),
   g.call('attrfind %s %s',fnId(g.arg('id')),g.arg('name')),
   g.branch(eq(var_('ev'),num(0)),[g.call('fail %s',join(join(txt("AttributeError: 'function' object has no attribute '"),g.arg('name')),txt("'"))),stop()]),
   g.set('evtype',g.item('IAttrType',var_('ev'))),g.set('ev',g.item('IAttrVal',var_('ev'))),g.set('evK',txt('')),
 ]);
 g.sub('bcontro_502uxu6xi',[
   g.call('evalCtx828 %s %s %s',num(1),num(1),num(0)),
   g.branch(eq(var_('evtype'),txt('F')),[
     push(var_('ev')),push(tok(num(3))),g.call('evalCtx828 %s %s %s',num(5),var_('count'),num(0)),
     ...pop('name'),...pop('iid'),g.branch(eq(var_('error'),txt('')),[g.call('aset %s %s %s %s',fnId(var_('iid')),var_('name'),var_('evtype'),var_('ev'))]),
   ],[fail('AttributeError: only instances have attributes')]),
 ],'SUBSTACK2');
 before('bproced_dga1hphz6',[g.branch(eq(var_('evtype'),txt('F')),[g.call(fnAttr,var_('ev'),off(2)),stop()])]);
 before('bproced_dg22afvb2',[g.branch(eq(var_('evtype'),txt('F')),[g.call(fnAttr,var_('ev'),var_('atnm')),g.change('fnlimit',-1),stop()])]);
 after('bdatase_15t7b6rj45',[g.set('evtype',txt('S'))]);
 after(g.proc('aug242write %s %s %s %s %s %s'),[g.branch(eq(g.arg('type'),txt('F')),[
   g.call('attrfind %s %s',fnId(g.arg('id')),g.arg('name')),
   g.branch(eq(var_('ev'),num(0)),[fail('AttributeError: function attribute not found'),stop()]),
   g.call('inplace830 %s %s %s %s %s',g.item('IAttrVal',var_('ev')),g.item('IAttrType',var_('ev')),g.arg('op'),g.arg('lo'),g.arg('hi')),
   g.branch(eq(var_('error'),txt('')),[g.call('aset %s %s %s %s',fnId(g.arg('id')),g.arg('name'),var_('evtype'),var_('ev'))]),stop(),
 ])]);
 // A local binding to a function object is authoritative. Picking the last
 // global registration with the same textual name loses closure identity.
 before('bcontro_v8rjstnqd',[g.call('lookup %s',g.arg('fn')),g.branch(and(gt(var_('found'),num(0)),eq(g.item('Types',var_('found')),txt('F'))),[g.set('fi',g.item('Values',var_('found')))])]);
 // Bind a normal def to its exact function identity, just as lambdas and
 // returned functions are bound; class declarations retain their own route.
 after('bproced_1w01qhhlk',[g.branch(eq(var_('error'),txt('')),[g.call('assign %s %s %s',tok(num(2)),g.len('FnName'),txt('F'))])]);
 // Stack decorators in source order, applying the innermost first, and bind
 // the exact resulting function object rather than the undecorated binding.
 g.gen.addVar('Interpreter','decorator closing suffix','');
 replace('bdatase_tim3xpslv',[g.branch(eq(var_('DecExp'),txt('')),[g.set('DecExp',var_('ev')),g.set('decorator closing suffix',txt(')'))],[g.set('DecExp',join(join(var_('DecExp'),txt('(')),var_('ev'))),g.set('decorator closing suffix',join(var_('decorator closing suffix'),txt(')')))])]);
 replace('bdatase_tix2prw3l',[g.set('dcx',join(join(var_('DecExp'),txt('(')),join(var_('DecNam'),var_('decorator closing suffix'))))]);
 after('bdatase_tiyeompqp',[g.set('decorator closing suffix',txt(''))]);
 after('bdataad_tk60hfsiy',[g.call('assign %s %s %s',var_('DecNam'),var_('widx'),txt('F'))]);
 // A nested call must never finalize an enclosing frame's try/finally by
 // comparing its unrelated program counter with the enclosing source range.
 g.plug('bcontro_8ssf7olrs','CONDITION',[2,and(eq(g.item('FinC',g.len('FinC')),var_('cdepth')),b['bcontro_8ssf7olrs'].inputs.CONDITION[1])]);
 // FnPar stores *args and **kwargs with their syntactic prefixes, but cell
 // identity is the bare bound parameter. Resolve these as locals of the
 // defining frame rather than accidentally sharing a caller's cell.
 after('bproced_d774p0ee',[g.branch(eq(var_('cs776ok'),num(0)),[
   g.call('nameEq776 %s %s',g.item('FnPar',var_('ci763')),join(txt('*'),g.arg('name'))),
   g.branch(eq(var_('cs776ok'),num(0)),[g.call('nameEq776 %s %s',g.item('FnPar',var_('ci763')),join(txt('**'),g.arg('name')))]),
 ])]);
 // Nested closures also inherit free variables captured by the immediate
 // function, even when that function has not yet read those variables into
 // its materialized Names table. Extend the new closure before resolving its
 // cell IDs; the lexical parent's existing cell supplies the live binding.
 const cpNames=['capture parent index','capture parent end','capture child scan','capture child found','capture inherited name'];
 for(const n of cpNames)g.gen.addVar('Interpreter',n,0);
 const repeatUntil=(condition,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,condition]});g.sub(id,body);return id;};
 const parentFn=()=>g.item('FnStack',var_('cd763'));
 before('bdatase_sx630xtv',[g.branch(gt(var_('cd763'),num(0)),[
   g.set('capture parent index',g.item('CloB',parentFn())),g.set('capture parent end',add(var_('capture parent index'),g.item('CloL',parentFn()))),
   g.branch(gt(var_('capture parent index'),num(0)),[repeatUntil(not(lt(var_('capture parent index'),var_('capture parent end'))),[
     g.set('capture inherited name',g.item('CloN',var_('capture parent index'))),g.set('capture child found',num(0)),g.set('capture child scan',g.item('CloB',g.len('FnName'))),
     repeatUntil(or(gt(var_('capture child scan'),g.len('CloN')),eq(var_('capture child found'),num(1))),[
       g.call('nameEq776 %s %s',g.item('CloN',var_('capture child scan')),var_('capture inherited name')),
       g.branch(eq(var_('cs776ok'),num(1)),[g.set('capture child found',num(1))]),g.change('capture child scan',1),
     ]),
     g.branch(eq(var_('capture child found'),num(0)),[
       g.add('CloN',var_('capture inherited name')),g.add('CloV',g.item('CloV',var_('capture parent index'))),g.add('CloT',g.item('CloT',var_('capture parent index'))),
       repl('CloL',g.len('FnName'),add(g.item('CloL',g.len('FnName')),num(1))),
     ]),g.change('capture parent index',1),
   ])]),
 ])]);
 // Recursive dictionary indexing must preserve the caller's key and boundary
 // across the RHS evaluation. Fetch the current shared dictionary afterward,
 // so another recursive insertion is not overwritten by a stale snapshot.
 const isRegs=['isSp','isRec','isRecT','isKeyV','isKeyT','isKeyE','isKeyF'];
 before('bproced_6j9ek2v9o',isRegs.map(n=>push(var_(n))));
 after('bproced_6j9ek2v9o',[
   ...[...isRegs].reverse().flatMap(pop),push(var_('ev')),push(var_('evtype')),push(var_('evK')),
   g.call('lookup %s',tok(g.arg('lo'))),g.branch(and(gt(var_('found'),num(0)),eq(g.item('Types',var_('found')),txt('D'))),[g.set('isRec',g.item('Values',var_('found')))]),
   ...pop('evK'),...pop('evtype'),...pop('ev'),
 ]);
 // Inserting a mutable value with append must store its object identity, as
 // list literals already do. Otherwise the row later obtained by indexing
 // becomes an unconnected copy (e.g. adjacency lists with residual edges).
 for(const [evalId,encodeId] of [['bproced_1akryhehz','bproced_4dstuuhcj'],['v5:Interpreter:1497','v5:Interpreter:1526']]){
   before(evalId,[g.set('valueRef827',num(0))]);
   before(encodeId,[g.branch(or(eq(var_('evtype'),txt('L')),eq(var_('evtype'),txt('D'))),[
     g.branch(gt(var_('valueRef827'),num(0)),[
       g.set('ev',var_('valueRef827')),g.branch(eq(var_('evtype'),txt('D')),[g.set('evtype',txt('&'))],[g.set('evtype',txt('!'))]),
     ],[g.call('packRef827 %s %s %s %s',add(g.arg('lo'),num(4)),sub(g.arg('hi'),num(1)),var_('ev'),var_('evtype'))]),
   ])]);
 }
 // For loops over a user generator must consume one value at a time. A
 // proxy iterator can reuse the existing lazy-loop state machinery.
 const genIter='generator iterator %s';g.body(g.define(genIter,['data']),[
   g.add('ItSrc',g.arg('data')),g.add('ItPos',num(1)),g.set('ev',g.len('ItSrc')),g.set('evtype',txt('Y')),g.set('evK',txt('')),
 ]);
 for(const id of ['bcontro_pal5hc31','bcontro_p6t4eb5f'])before(id,[g.branch(and(eq(var_('evtype'),txt('G')),eq(letter(num(1),var_('ev')),txt('G'))),[g.call(genIter,var_('ev'))])]);
 // An unbound descriptor for a string method is a callable, not a string
 // instance's attribute. Dispatch it with the explicit receiver argument.
 const unbound='unbound string method %s %s %s';
 g.body(g.define(unbound,['method','lo','hi']),[
   g.call('evalCtx828 %s %s %s',g.arg('lo'),g.arg('hi'),num(0)),g.branch(not(eq(var_('error'),txt(''))),[stop()]),
   g.branch(not(eq(var_('evtype'),txt('S'))),[fail('TypeError: string descriptor needs a str instance'),stop()]),
   g.branch(eq(g.arg('method'),txt('strip')),[g.call('trimsp %s',var_('ev'))],[g.call('scase %s %s',var_('ev'),g.arg('method'))]),
   g.set('evtype',txt('S')),g.set('evK',txt('')),
 ]);
 const methodName=()=>off(2);
 after(g.proc('evalCtx828 %s %s %s'),[
   g.branch(and(and(eq(off(0),txt('str')),eq(off(1),txt('.'))),and(eq(g.arg('hi'),add(g.arg('lo'),num(2))),or(eq(methodName(),txt('strip')),or(eq(methodName(),txt('lower')),eq(methodName(),txt('upper')))))),[
     g.call('lookup %s',txt('str')),g.branch(eq(var_('found'),num(0)),[g.set('ev',join(join(txt('<built-in function __str_'),methodName()),txt('>'))),g.set('evtype',txt('S')),g.set('evK',txt('')),g.set('builtin827',num(1)),stop()]),
   ]),
 ]);
 after(g.proc('callfn %s %s %s'),[
   ...['strip','lower','upper'].map(n=>g.branch(eq(g.arg('fn'),txt('__str_'+n)),[g.call(unbound,txt(n),g.arg('lo'),g.arg('hi')),stop()])),
 ]);
 return {removed:sweep(g.t)};
}};
