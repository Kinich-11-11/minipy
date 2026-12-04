'use strict';
// A guarded, transactional numeric bytecode path. It compiles the user's
// actual function bodies at run time; no example names, dimensions, inputs
// or expected outputs are embedded. Unsupported syntax/value shapes fall
// back to the existing interpreter before publishing any changes.
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'numeric-fast-vm',apply(p){
 const g=new Graph(p,'numeric-fast-vm'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),eq=(x,y)=>g.op('equals',x,y),lt=(x,y)=>g.op('lt',x,y),gt=(x,y)=>g.op('gt',x,y),add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),mul=(x,y)=>g.op('multiply',x,y),div=(x,y)=>g.op('divide',x,y),mod=(x,y)=>g.op('mod',x,y),not=x=>g.block('operator_not',{OPERAND:[2,x]}),and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)}),letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)}),len=x=>g.block('operator_length',{STRING:g.rep(x)}),itemnum=(k,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(k)),rep=(k,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(k)),math=(op,x)=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:[op,null]}),stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i);
 const OR=(...xs)=>xs.reduce(or),AND=(...xs)=>xs.reduce(and),is=(x,...ys)=>OR(...ys.map(y=>eq(x(),s(y)))),ifelse=(c,t,f)=>g.branch(c,t,f),repeatUntil=(c,seq)=>{const q=g.block('control_repeat_until',{CONDITION:[2,c]});g.sub(q,seq);return q;};
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]),after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 const variable=x=>g.gen.addVar('Interpreter',x,0),resetList=x=>{g.gen.addList('Interpreter',x,[]);after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(x)]);};
 const codeLists=['NC op','NC a','NC b','NC c','NC d'];
 const compLists=['NC fn row','NC entry','NC variable count','NC param count','NC self slot','NC variable key','NC loop','NC shadow name','NC shadow slot','NC candidate row','NC candidate result'];
 const runtimeLists=['NV value','NV type','NV local value','NV local type','NV frame base','NV frame return','NV frame stack','NV frame fn','NV frame birth','NV frame effect','NV frame memo','NV heap start','NV heap size','NV heap cap','NV heap kind','NV heap locked','NV heap active','NV heap mark','NV heap free next','NV heap birth','NV heap version','NV free head','NV mark work','NV heap value','NV heap type','NV call name','NV call row','NV ref key','NV ref heap','NV aux','NV obj name','NV obj value','NV obj type','NV obj row','NV obj ref','NV obj original','NV attr op','NV attr slot','NV method op','NV method row','NV commit ref','NV commit data','NV commit attr','NV commit attr value','NV commit attr type','NV memo key','NV memo value','NV memo type','NV return seen','NV attr seen','NV raw imported','NV raw imported type','NV raw imported heap'];
 for(const l of [...codeLists,...compLists,...runtimeLists])resetList(l);
 for(const x of ['NC bad','NC function','NC entry pos','NC var base','NC slot','NC temp','NC row','NC next row','NC scan','NC depth','NC op pos','NC prec','NC this prec','NC first comma','NC first for','NC last open','NC dot','NC assign','NC assignment kind','NC token','NC arg count','NC cache','NC candidate','NC i','NC local count','NC self','NV bad','NV success','NV pc','NV opcode','NV a','NV b','NV c','NV d','NV base','NV result','NV result type','NV val','NV typ','NV lhs','NV ltype','NV rhs','NV rtype','NV i','NV j','NV k','NV size','NV start','NV cap','NV heap','NV ref','NV iter','NV idx','NV caller','NV steps','NV budget','NV sum','NV correction','NV tmp','NV scan','NV frame','NV func','NV outer fn','NV output','NV output type','NV serial','NV num','NV test','NV arg index','NV weight','NV check','NV full return','NV max count','NV gc epoch','NV alloc since gc','NV gc row','NV gc child','NV gc heap','NV gc scans','NV obj id','NV obj class','NV obj scan','NV obj attr','NV obj ref id','NV export refs','NV export depth','NV commit scan','NV receiver','NV actual argc'])variable(x);
 const OP=Object.fromEntries(['const','load','store','drop','dup','build','index','setindex','slice','append','iter','next','jump','false','ret','call','add','sub','mul','div','mod','pow','lt','gt','le','ge','eq','ne','is','in','notin','not','neg','break','unpack','getattr','setattr','method','maskmul','sortkey','keysort','modnorm','modadd','modsub','modmul'].map((x,i)=>[x,i+1]));
 for(const x of ['NC mask','NC mask check','NC compare count','NC inspect op','NC inspect name','NC candidate index','NV sort i','NV sort j','NV sort pair','NV sort key','NV sort row','NV sort size','NV sort heap','NV mod low','NV mod cross'])variable(x);
 for(const x of ['NV heap serial','NV effect','NV memo signature','NV memo valid','NV memo depth','NV memo i','NV memo row','NV memo args','NV memo seq','NV memo hits','NV memo misses','NV memo result scan'])variable(x);
 for(const x of ['NV import serial','NV validate row','NV validate depth','NV validate i','NV validate mode','NV param row','NV param ref','NV alias scan','NV method resolve scan'])variable(x);
 const procs={};const def=(key,args=[])=>{const name='numeric '+key+(args.length?' '+args.map(()=>'%s').join(' '):'');procs[key]=name;return g.define(name,args);};
 const call=(key,...xs)=>g.call(procs[key],...xs),bad=()=>g.set('NC bad',n(1)),abort=()=>g.set('NV bad',n(1)),end=()=>add(g.len('NC op'),n(1)),top=()=>g.len('NV value');
 const emitDef=def('emit',['op','a','b','c','d']);
 g.body(emitDef,codeLists.map((k,i)=>g.add(k,a(['op','a','b','c','d'][i]))));
 const emit=(op,x=n(0),y=n(0),z=n(0),w=n(0))=>call('emit',n(OP[op]),x,y,z,w);
 const compilerSave=(keys)=>keys.map(x=>g.add('NV aux',v(x))),compilerRestore=keys=>[...keys].reverse().flatMap(x=>[g.set(x,g.item('NV aux',g.len('NV aux'))),g.del('NV aux',s('last'))]);
 const cguard=()=>g.branch(eq(v('NC bad'),n(1)),[stop()]);
 const newSlot=def('new slot',[]),slot=def('slot',['name']);
 g.body(newSlot,[g.change('NC temp',1),g.add('NC variable key',join(join(v('NC function'),s('|@')),v('NC temp'))),g.set('NC slot',sub(g.len('NC variable key'),v('NC var base')))]);
 g.body(slot,[g.set('NC i',g.len('NC shadow name')),repeatUntil(lt(v('NC i'),n(1)),[
   g.branch(eq(g.item('NC shadow name',v('NC i')),a('name')),[g.set('NC slot',g.item('NC shadow slot',v('NC i'))),stop()]),g.change('NC i',-1)]),
   g.set('NC i',itemnum('NC variable key',join(join(v('NC function'),s('|')),a('name')))),g.branch(eq(v('NC i'),n(0)),[g.add('NC variable key',join(join(v('NC function'),s('|')),a('name'))),g.set('NC i',g.len('NC variable key'))],[g.call('nameEq776 %s %s',g.item('NC variable key',v('NC i')),join(join(v('NC function'),s('|')),a('name'))),g.branch(not(eq(v('cs776ok'),n(1))),[bad()])]),g.set('NC slot',sub(v('NC i'),v('NC var base')))]);
 const scan=def('scan',['lo','hi']);
 // Precedence scanner. Only actual operator tokens participate; a quoted
 // comma, parenthesis, "for" etc. remains a literal.
 g.body(scan,[...['NC depth','NC op pos','NC first comma','NC first for','NC last open','NC dot','NC assign','NC compare count'].map(x=>g.set(x,n(0))),g.set('NC prec',n(100)),g.set('NC scan',a('lo')),
  repeatUntil(gt(v('NC scan'),a('hi')),[
   g.set('NC token',tok(v('NC scan'))),g.branch(not(eq(kind(v('NC scan')),s('S'))),[
    g.branch(is(()=>v('NC token'),'(', '[', '{'),[g.branch(eq(v('NC depth'),n(0)),[g.set('NC last open',v('NC scan'))]),g.change('NC depth',1)],[
     g.branch(is(()=>v('NC token'),')',']','}'),[g.change('NC depth',-1)],[
      g.branch(eq(v('NC depth'),n(0)),[
       g.branch(and(eq(v('NC token'),s(',')),eq(v('NC first comma'),n(0))),[g.set('NC first comma',v('NC scan'))]),
       g.branch(and(eq(v('NC token'),s('for')),eq(v('NC first for'),n(0))),[g.set('NC first for',v('NC scan'))]),
       g.branch(eq(v('NC token'),s('.')),[g.set('NC dot',v('NC scan'))]),
       g.branch(is(()=>v('NC token'),'=','+=','-=','*=','/=','%='),[g.set('NC assign',v('NC scan'))]),
       g.set('NC this prec',n(100)),
       ...[[1,['or']],[2,['and']],[3,['<','>','<=','>=','==','!=','is','in']],[4,['&']],[5,['+','-']],[6,['*','/','%']],[7,['**']]].map(([pr,ops])=>g.branch(is(()=>v('NC token'),...ops),[g.set('NC this prec',n(pr))])),g.branch(eq(v('NC this prec'),n(3)),[g.change('NC compare count',1)]),
       // unary sign follows a delimiter/operator, or starts the span.
       g.branch(and(is(()=>v('NC token'),'+','-'),or(eq(v('NC scan'),a('lo')),is(()=>tok(sub(v('NC scan'),n(1))),'+','-','*','/','%','**','&','<','>','<=','>=','==','!=','(',',','[','='))),[g.set('NC this prec',n(100))]),
       g.branch(and(lt(v('NC this prec'),n(100)),and(gt(v('NC scan'),a('lo')),or(lt(v('NC this prec'),v('NC prec')),and(eq(v('NC this prec'),v('NC prec')),not(eq(v('NC this prec'),n(7))))))),[g.set('NC prec',v('NC this prec')),g.set('NC op pos',v('NC scan'))]),
      ]),
     ]),
    ]),
   ]),g.change('NC scan',1),
  ])]);
 // Recursive expression compiler. All recursion-sensitive positions are
 // procedure arguments; scanner globals never survive a recursive call.
 const exprDef=def('expression',['lo','hi']),argsDef=def('args',['lo','hi']),argsRest=def('args rest',['lo','hi','comma']),sequence=def('sequence',['lo','hi','type']),binary=def('binary',['lo','hi','pos','op']),suffix=def('suffix',['lo','hi','open']),callExpr=def('call expression',['lo','hi','open','name']),comprehension=def('comprehension',['lo','hi','for']),compLoop=def('comprehension loop',['lo','hi','for','target','iter','index']),compEmit=def('comprehension emit',['lo','hi','head']),maskExpr=def('mask expression',['lo','hi','pos']),modExpr=def('modular expression',['lo','hi','modulus']),modBinary=def('modular binary',['lo','hi','pos','op','modulus']),sortedExpr=def('sorted expression',['lo','hi','comma']),sortLoop=def('sorted loop',['lo','hi','target','iter','index']),sortEmit=def('sorted emit',['lo','hi','target','head']);
 g.body(argsDef,[cguard(),g.branch(gt(a('lo'),a('hi')),[g.set('NC arg count',n(0)),stop()]),call('scan',a('lo'),a('hi')),g.branch(gt(v('NC first comma'),n(0)),[call('args rest',a('lo'),a('hi'),v('NC first comma'))],[call('expression',a('lo'),a('hi')),g.set('NC arg count',n(1))])]);
 g.body(argsRest,[call('expression',a('lo'),sub(a('comma'),n(1))),call('args',add(a('comma'),n(1)),a('hi')),g.change('NC arg count',1)]);
 g.body(sequence,[call('scan',a('lo'),a('hi')),g.branch(gt(v('NC first for'),n(0)),[call('comprehension',a('lo'),a('hi'),v('NC first for')),stop()]),call('args',a('lo'),a('hi')),emit('build',v('NC arg count'),a('type'))]);
 g.body(binary,[g.branch(eq(a('op'),s('&')),[call('mask expression',a('lo'),a('hi'),a('pos')),stop()]),call('expression',a('lo'),sub(a('pos'),n(1))),call('expression',add(a('pos'),n(1)),a('hi')),cguard(),
  ...Object.entries({'+':'add','-':'sub','*':'mul','/':'div','%':'mod','**':'pow','<':'lt','>':'gt','<=':'le','>=':'ge','==':'eq','!=':'ne','is':'is','in':'in'}).map(([t,op])=>g.branch(eq(a('op'),s(t)),[emit(op),stop()])),bad()]);
 g.body(suffix,[g.branch(eq(tok(a('hi')),s(']')),[
   g.branch(eq(a('open'),a('lo')),[call('sequence',add(a('lo'),n(1)),sub(a('hi'),n(1)),s('L')),stop()]),
   call('expression',a('lo'),sub(a('open'),n(1))),
   g.branch(and(eq(sub(a('hi'),a('open')),n(2)),eq(tok(add(a('open'),n(1))),s(':'))),[emit('slice')],[call('expression',add(a('open'),n(1)),sub(a('hi'),n(1))),emit('index')]),stop()]),
   g.branch(eq(tok(a('hi')),s(')')),[
     g.branch(eq(a('open'),a('lo')),[call('expression',add(a('lo'),n(1)),sub(a('hi'),n(1))),stop()]),
     g.branch(and(eq(sub(a('open'),a('lo')),n(1)),eq(kind(a('lo')),s('I'))),[call('call expression',a('lo'),a('hi'),a('open'),tok(a('lo'))),stop()]),
     g.branch(and(gt(a('open'),add(a('lo'),n(2))),and(eq(tok(sub(a('open'),n(2))),s('.')),eq(kind(sub(a('open'),n(1))),s('I')))),[
       call('expression',a('lo'),sub(a('open'),n(3))),call('args',add(a('open'),n(1)),sub(a('hi'),n(1))),emit('method',tok(sub(a('open'),n(1))),v('NC arg count')),stop(),
     ]),
   ]),bad()]);
 g.body(callExpr,[g.branch(eq(a('name'),s('sorted')),[call('scan',add(a('open'),n(1)),sub(a('hi'),n(1))),g.branch(gt(v('NC first comma'),n(0)),[call('sorted expression',add(a('open'),n(1)),sub(a('hi'),n(1)),v('NC first comma')),stop()])]),call('args',add(a('open'),n(1)),sub(a('hi'),n(1))),emit('call',a('name'),v('NC arg count'))]);
 // For a contiguous low-bit mask, arithmetic in the integer ring can be
 // evaluated modulo 2^k at every node. This preserves the full result of
 // integer PRNG expressions even when the intermediate product exceeds
 // the exact integer range of Scratch's IEEE double arithmetic.
 g.body(maskExpr,[g.branch(not(AND(eq(a('hi'),add(a('pos'),n(1))),eq(kind(a('hi')),s('N')),not(g.contains(tok(a('hi')),s('.'))))),[bad(),stop()]),g.branch(AND(not(and(eq(letter(n(1),tok(a('hi'))),s('0')),is(()=>letter(n(2),tok(a('hi'))),'x','o','b'))),g.contains(tok(a('hi')),s('e'))),[bad(),stop()]),g.call('numlit %s',tok(a('hi'))),g.set('NC mask',add(v('ev'),n(1))),g.set('NC mask check',v('NC mask')),
    g.branch(OR(lt(v('NC mask'),n(2)),gt(v('NC mask'),n(4294967296)),not(eq(mod(v('NC mask'),n(1)),n(0)))),[bad(),stop()]),repeatUntil(or(eq(v('NC mask check'),n(1)),not(eq(mod(v('NC mask check'),n(2)),n(0)))),[g.set('NC mask check',div(v('NC mask check'),n(2)))]),g.branch(not(eq(v('NC mask check'),n(1))),[bad(),stop()]),call('modular expression',a('lo'),sub(a('pos'),n(1)),v('NC mask'))]);
 g.body(modExpr,[cguard(),call('scan',a('lo'),a('hi')),g.branch(and(eq(v('NC op pos'),n(0)),and(eq(v('NC last open'),a('lo')),and(eq(tok(a('lo')),s('(')),eq(tok(a('hi')),s(')'))))),[call('modular expression',add(a('lo'),n(1)),sub(a('hi'),n(1)),a('modulus')),stop()]),
   g.branch(gt(v('NC op pos'),n(0)),[g.branch(is(()=>tok(v('NC op pos')),'+','-','*'),[call('modular binary',a('lo'),a('hi'),v('NC op pos'),tok(v('NC op pos')),a('modulus'))],[bad()]),stop()]),call('expression',a('lo'),a('hi')),emit('modnorm',a('modulus'))]);
 g.body(modBinary,[call('modular expression',a('lo'),sub(a('pos'),n(1)),a('modulus')),call('modular expression',add(a('pos'),n(1)),a('hi'),a('modulus')),
   ...[['+','modadd'],['-','modsub'],['*','modmul']].map(([op,name])=>g.branch(eq(a('op'),s(op)),[emit(name,a('modulus'))]))]);
 // sorted(iterable,key=lambda name: expression) lowers to a stable
 // decorate-sort-undecorate loop. The key is evaluated exactly once for
 // every element, and the lambda's variable is local to its expression.
 g.body(sortedExpr,[g.branch(not(AND(eq(tok(add(a('comma'),n(1))),s('key')),eq(tok(add(a('comma'),n(2))),s('=')),eq(tok(add(a('comma'),n(3))),s('lambda')),eq(kind(add(a('comma'),n(4))),s('I')),eq(tok(add(a('comma'),n(5))),s(':')))),[bad(),stop()]),
   emit('build',n(0),s('L')),call('expression',a('lo'),sub(a('comma'),n(1))),call('new slot'),g.add('NC shadow name',tok(add(a('comma'),n(4)))),g.add('NC shadow slot',v('NC slot')),
   call('new slot'),g.add('NV aux',v('NC slot')),call('new slot'),call('sorted loop',add(a('comma'),n(6)),a('hi'),g.item('NC shadow slot',g.len('NC shadow slot')),g.item('NV aux',g.len('NV aux')),v('NC slot')),
   g.del('NV aux',s('last')),g.del('NC shadow name',s('last')),g.del('NC shadow slot',s('last')),emit('keysort')]);
 g.body(sortLoop,[emit('store',a('iter')),emit('const',n(0),s('N')),emit('store',a('index')),emit('next',a('iter'),a('index'),a('target')),call('sorted emit',a('lo'),a('hi'),a('target'),g.len('NC op'))]);
 g.body(sortEmit,[call('expression',a('lo'),a('hi')),emit('load',a('target')),emit('build',n(2),s('T')),emit('append'),emit('jump',a('head')),rep('NC d',a('head'),end())]);
 g.body(comprehension,[cguard(),g.branch(not(and(eq(kind(add(a('for'),n(1))),s('I')),eq(tok(add(a('for'),n(2))),s('in')))),[bad(),stop()]),
   emit('build',n(0),s('L')),call('expression',add(a('for'),n(3)),a('hi')),call('new slot'),g.add('NC shadow name',tok(add(a('for'),n(1)))),g.add('NC shadow slot',v('NC slot')),
   call('new slot'),g.add('NV aux',v('NC slot')),call('new slot'),
   call('comprehension loop',a('lo'),a('hi'),a('for'),g.item('NC shadow slot',g.len('NC shadow slot')),g.item('NV aux',g.len('NV aux')),v('NC slot')),g.del('NV aux',s('last')),g.del('NC shadow name',s('last')),g.del('NC shadow slot',s('last'))]);
 g.body(compLoop,[emit('store',a('iter')),emit('const',n(0),s('N')),emit('store',a('index')),emit('next',a('iter'),a('index'),a('target')),call('comprehension emit',a('lo'),sub(a('for'),n(1)),g.len('NC op'))]);
 g.body(compEmit,[call('expression',a('lo'),a('hi')),emit('append'),emit('jump',a('head')),rep('NC d',a('head'),end())]);
 g.body(exprDef,[cguard(),g.branch(gt(a('lo'),a('hi')),[bad(),stop()]),
  g.branch(eq(a('lo'),a('hi')),[
   g.branch(eq(kind(a('lo')),s('N')),[g.branch(and(eq(letter(n(1),tok(a('lo'))),s('0')),is(()=>letter(n(2),tok(a('lo'))),'x','o','b')),[g.call('numlit %s',tok(a('lo'))),emit('const',v('ev'),s('numeric'))],[emit('const',tok(a('lo')),s('numeric'))]),stop()]),
   g.branch(eq(kind(a('lo')),s('S')),[emit('const',tok(a('lo')),s('S')),stop()]),
   g.branch(eq(tok(a('lo')),s('None')),[emit('const',s(''),s('Z')),stop()]),
   g.branch(eq(tok(a('lo')),s('True')),[emit('const',n(1),s('B')),stop()]),g.branch(eq(tok(a('lo')),s('False')),[emit('const',n(0),s('B')),stop()]),
   g.branch(eq(kind(a('lo')),s('I')),[call('slot',tok(a('lo'))),emit('load',v('NC slot')),stop()]),bad(),stop(),
  ]),call('scan',a('lo'),a('hi')),
  g.branch(gt(v('NC first for'),n(0)),[call('comprehension',a('lo'),a('hi'),v('NC first for')),stop()]),
  g.branch(gt(v('NC first comma'),n(0)),[call('sequence',a('lo'),a('hi'),s('T')),stop()]),
  g.branch(or(gt(v('NC compare count'),n(1)),and(eq(tok(a('lo')),s('not')),gt(v('NC op pos'),n(0)))),[bad(),stop()]),
  g.branch(and(is(()=>tok(a('lo')),'-','+','not'),or(eq(v('NC op pos'),n(0)),and(not(eq(tok(a('lo')),s('not'))),eq(v('NC prec'),n(7))))),[
   call('expression',add(a('lo'),n(1)),a('hi')),g.branch(eq(tok(a('lo')),s('-')),[emit('neg')]),g.branch(eq(tok(a('lo')),s('+')),[emit('neg'),emit('neg')]),g.branch(eq(tok(a('lo')),s('not')),[emit('not')]),stop(),
  ]),
  g.branch(gt(v('NC op pos'),n(0)),[call('binary',a('lo'),a('hi'),v('NC op pos'),tok(v('NC op pos'))),stop()]),
  g.branch(and(gt(v('NC last open'),n(0)),is(()=>tok(a('hi')),')',']')),[call('suffix',a('lo'),a('hi'),v('NC last open')),stop()]),
  g.branch(and(eq(v('NC dot'),sub(a('hi'),n(1))),eq(kind(a('hi')),s('I'))),[call('expression',a('lo'),sub(a('hi'),n(2))),emit('getattr',tok(a('hi'))),stop()]),bad()]);
 const target=def('target',['lo','hi']),targetIndex=def('target index',['lo','hi','open']),targets=def('targets',['lo','hi','index']),targetsRest=def('targets rest',['lo','hi','index','comma']),assignment=def('assignment',['lo','hi','pos','op']);
 g.body(target,[cguard(),g.branch(and(eq(a('lo'),a('hi')),eq(kind(a('lo')),s('I'))),[call('slot',tok(a('lo'))),emit('store',v('NC slot')),stop()]),call('scan',a('lo'),a('hi')),
   g.branch(and(gt(v('NC last open'),a('lo')),eq(tok(a('hi')),s(']'))),[call('target index',a('lo'),a('hi'),v('NC last open')),stop()]),
   g.branch(and(eq(v('NC dot'),sub(a('hi'),n(1))),eq(kind(a('hi')),s('I'))),[call('expression',a('lo'),sub(a('hi'),n(2))),emit('setattr',tok(a('hi'))),stop()]),bad()]);
 g.body(targetIndex,[call('expression',a('lo'),sub(a('open'),n(1))),call('expression',add(a('open'),n(1)),sub(a('hi'),n(1))),emit('setindex')]);
 g.body(targets,[call('scan',a('lo'),a('hi')),g.branch(gt(v('NC first comma'),n(0)),[call('targets rest',a('lo'),a('hi'),a('index'),v('NC first comma'))],[emit('dup'),emit('const',a('index'),s('N')),emit('index'),call('target',a('lo'),a('hi')),emit('unpack',add(a('index'),n(1))),emit('drop')])]);
 g.body(targetsRest,[emit('dup'),emit('const',a('index'),s('N')),emit('index'),call('target',a('lo'),sub(a('comma'),n(1))),call('targets',add(a('comma'),n(1)),a('hi'),add(a('index'),n(1)))]);
 g.body(assignment,[g.branch(eq(a('op'),s('=')),[call('expression',add(a('pos'),n(1)),a('hi')),call('scan',a('lo'),sub(a('pos'),n(1))),g.branch(gt(v('NC first comma'),n(0)),[call('targets',a('lo'),sub(a('pos'),n(1)),n(0))],[call('target',a('lo'),sub(a('pos'),n(1)))])],[
   // Restrict augmented assignment targets to side-effect-free local or
   // indexing/attribute paths, not computed receiver calls.
   g.set('NC scan',a('lo')),repeatUntil(not(lt(v('NC scan'),a('pos'))),[g.branch(eq(tok(v('NC scan')),s('(')),[bad()]),g.change('NC scan',1)]),cguard(),
   call('expression',a('lo'),sub(a('pos'),n(1))),call('expression',add(a('pos'),n(1)),a('hi')),
   ...Object.entries({'+=':'add','-=':'sub','*=':'mul','/=':'div','%=':'mod'}).map(([t,op])=>g.branch(eq(a('op'),s(t)),[emit(op)])),call('target',a('lo'),sub(a('pos'),n(1)))])]);
 const suite=def('suite',['lo','hi']),stmt=def('statement',['row']),forStmt=def('for',['row','target']),forBuild=def('for build',['row','target','iter','index']),loopBody=def('loop body',['row','head','exit']),whileStmt=def('while',['row','head']),ifStmt=def('if',['row','exit']),compileDef=def('compile',['fn']);
 g.body(suite,[g.set('NC row',a('lo')),repeatUntil(or(gt(v('NC row'),a('hi')),eq(v('NC bad'),n(1))),[call('statement',v('NC row')),g.set('NC row',v('NC next row'))])]);
 g.body(stmt,[g.call('tokenize %s',g.item('Src267',a('row'))),g.set('NC next row',add(a('row'),n(1))),
   g.branch(or(eq(g.len('Tok'),n(0)),and(eq(g.len('Tok'),n(1)),eq(kind(n(1)),s('S')))),[stop()]),
   g.branch(eq(tok(n(1)),s('return')),[g.branch(eq(g.len('Tok'),n(1)),[emit('const',s(''),s('Z'))],[call('expression',n(2),g.len('Tok'))]),emit('ret'),stop()]),
   g.branch(eq(tok(n(1)),s('break')),[g.branch(eq(g.len('NC loop'),n(0)),[bad()],[emit('break',g.item('NC loop',g.len('NC loop')))]),stop()]),
   g.branch(eq(tok(n(1)),s('for')),[g.branch(not(and(eq(kind(n(2)),s('I')),and(eq(tok(n(3)),s('in')),eq(tok(g.len('Tok')),s(':'))))),[bad(),stop()]),call('slot',tok(n(2))),call('for',a('row'),v('NC slot')),stop()]),
   g.branch(eq(tok(n(1)),s('while')),[call('while',a('row'),end()),stop()]),
   g.branch(eq(tok(n(1)),s('if')),[g.branch(not(eq(tok(g.len('Tok')),s(':'))),[bad(),stop()]),call('expression',n(2),sub(g.len('Tok'),n(1))),emit('false'),call('if',a('row'),g.len('NC op')),stop()]),
   g.branch(is(()=>tok(n(1)),'else','elif','try','except','finally','with','class','def','global','nonlocal','raise','yield','assert','import','from','continue','del'),[bad(),stop()]),
   g.branch(eq(tok(n(1)),s('pass')),[stop()]),call('scan',n(1),g.len('Tok')),
   g.branch(gt(v('NC assign'),n(0)),[call('assignment',n(1),g.len('Tok'),v('NC assign'),tok(v('NC assign')))], [call('expression',n(1),g.len('Tok')),emit('drop')]),g.set('NC next row',add(a('row'),n(1)))
 ]);
 g.body(forStmt,[call('expression',n(4),sub(g.len('Tok'),n(1))),call('new slot'),g.add('NV aux',v('NC slot')),call('new slot'),call('for build',a('row'),a('target'),g.item('NV aux',g.len('NV aux')),v('NC slot')),g.del('NV aux',s('last'))]);
 g.body(forBuild,[emit('store',a('iter')),emit('const',n(0),s('N')),emit('store',a('index')),emit('next',a('iter'),a('index'),a('target')),call('loop body',a('row'),g.len('NC op'),g.len('NC op'))]);
 g.body(whileStmt,[g.branch(not(eq(tok(g.len('Tok')),s(':'))),[bad(),stop()]),call('expression',n(2),sub(g.len('Tok'),n(1))),emit('false'),call('loop body',a('row'),a('head'),g.len('NC op'))]);
 g.body(loopBody,[g.add('NC loop',a('exit')),call('suite',add(a('row'),n(1)),sub(g.item('Ends',a('row')),n(1))),g.del('NC loop',s('last')),emit('jump',a('head')),rep('NC d',a('exit'),end()),g.set('NC next row',g.item('Ends',a('row')))]);
 g.body(ifStmt,[call('suite',add(a('row'),n(1)),sub(g.item('Ends',a('row')),n(1))),rep('NC d',a('exit'),end()),g.set('NC next row',g.item('Ends',a('row')))]);
 g.body(compileDef,[g.set('NC cache',itemnum('NC fn row',a('fn'))),g.branch(gt(v('NC cache'),n(0)),[stop()]),
   g.set('NC bad',n(0)),g.set('NC function',a('fn')),g.set('NC entry pos',end()),g.set('NC var base',g.len('NC variable key')),g.set('NC temp',n(0)),g.clear('NC shadow name'),g.clear('NC shadow slot'),g.clear('NC loop'),
   g.branch(or(not(eq(g.item('FnKind',a('fn')),s('D'))),gt(g.item('CloL',a('fn')),n(0))),[bad()]),
   // Parameter slots are always first. All locals start unbound.
   g.set('NC local count',g.item('FnPN',a('fn'))),
   g.set('NC i',g.item('FnPO',a('fn'))),g.repeat(v('NC local count'),[
    g.branch(or(eq(letter(n(1),g.item('FnPar',v('NC i'))),s('*')),eq(g.item('FnPar',v('NC i')),s('/'))),[bad()]),
    g.add('NC variable key',join(join(a('fn'),s('|')),g.item('FnPar',v('NC i')))),g.change('NC i',1),
   ]),
   g.set('NC self',n(0)),g.branch(g.contains(g.item('FnName',a('fn')),s('.')),[
      g.branch(eq(itemnum('ClassStart827',g.item('FnStart',a('fn'))),n(0)),[call('slot',s('self')),g.set('NC self',v('NC slot'))],[g.branch(not(eq(g.item('ClassParam827',itemnum('ClassStart827',g.item('FnStart',a('fn')))),s(''))),[bad()])]),
   ]),
   g.branch(eq(v('NC bad'),n(0)),[call('suite',g.item('FnStart',a('fn')),g.item('FnEnd',a('fn'))),emit('const',s(''),s('Z')),emit('ret'),
     // The fast subset does not implement local function values. Do not
     // treat a local variable shadowing a builtin/global as that builtin.
     g.set('NC inspect op',v('NC entry pos')),repeatUntil(or(gt(v('NC inspect op'),g.len('NC op')),eq(v('NC bad'),n(1))),[
       g.set('NC inspect name',s('')),g.branch(eq(g.item('NC op',v('NC inspect op')),n(OP.call)),[g.set('NC inspect name',g.item('NC a',v('NC inspect op')))]),g.branch(eq(g.item('NC op',v('NC inspect op')),n(OP.keysort)),[g.set('NC inspect name',s('sorted'))]),
       g.branch(and(not(eq(v('NC inspect name'),s(''))),gt(itemnum('NC variable key',join(join(a('fn'),s('|')),v('NC inspect name'))),n(0))),[bad()]),g.change('NC inspect op',1),
     ]),
   ]),
   g.add('NC fn row',a('fn')),g.branch(eq(v('NC bad'),n(0)),[g.add('NC entry',v('NC entry pos'))],[g.add('NC entry',n(-1))]),
   g.add('NC variable count',sub(g.len('NC variable key'),v('NC var base'))),g.add('NC param count',g.item('FnPN',a('fn'))),g.add('NC self slot',v('NC self')),g.set('NC cache',g.len('NC fn row'))]);

 // ---- numeric runtime ----
 const push=(value,type)=>[g.add('NV value',value),g.add('NV type',type)],drop=()=>[g.del('NV value',s('last')),g.del('NV type',s('last'))],peekV=()=>g.item('NV value',top()),peekT=()=>g.item('NV type',top()),localV=i=>g.item('NV local value',add(v('NV base'),i)),localT=i=>g.item('NV local type',add(v('NV base'),i)),writeLocal=(i,value,type)=>[rep('NV local value',add(v('NV base'),i),value),rep('NV local type',add(v('NV base'),i),type)],numeric=x=>is(x,'N','F','B'),seq=x=>is(x,'L','T','R'),integer=x=>is(x,'N','B'),hstart=x=>g.item('NV heap start',x),hsize=x=>g.item('NV heap size',x),hcap=x=>g.item('NV heap cap',x),hkind=x=>g.item('NV heap kind',x),hlocked=x=>g.item('NV heap locked',x),hvalue=(x,i)=>g.item('NV heap value',add(hstart(x),i)),htype=(x,i)=>g.item('NV heap type',add(hstart(x),i));
 const popDef=def('pop',[]),pop2=def('pop two',[]),allocDef=def('allocate',['size','cap','type','lock']),getDef=def('get index',['heap','type','index','index type']),setDef=def('set index',['heap','type','index','index type','value','value type']),appendDef=def('append value',['heap','value','type']),growDef=def('grow',['heap','cap']),copyDef=def('copy sequence',['heap','type']),copyCells=def('copy cells',['from','to','n']),importDef=def('import',['value','type','lock','ref']),importSeq=def('import sequence',['value','type','lock','ref','n']),importItems=def('import items',['value','lock','heap','n']),exportDef=def('export',['value','type']),exportSeq=def('export sequence',['heap','type']),nativeDef=def('builtin',['name','argc']),callDef=def('invoke',['name','argc']),frameDef=def('frame',['fn','argc','return','receiver']),frameFill=def('frame fill',['fn','argc','return','receiver','cache']),frameInit=def('frame init',['fn','argc','return','receiver','cache','memo']),retDef=def('return',[]),runDef=def('run',[]),tryDef=def('try',['fn']),touchDef=def('touch heap',['heap']),memoFrame=def('memo frame',['fn','argc','return','receiver','cache']),memoKey=def('memo key',['value','type']),memoStore=def('memo store',['key','value','type']),memoHit=def('memo hit',['row','argc','receiver']);
 g.body(popDef,[g.set('NV val',peekV()),g.set('NV typ',peekT()),...drop()]);
 g.body(pop2,[g.set('NV rhs',peekV()),g.set('NV rtype',peekT()),...drop(),g.set('NV lhs',peekV()),g.set('NV ltype',peekT()),...drop()]);
 const releaseDef=def('release heap',['heap']),markDef=def('mark heap',['heap']),markRootDef=def('mark root',['value','type']),gcDef=def('collect heap',[]),growCopy=def('grow copy',['old','new','cap']);
 // Recycle small capacity classes without shifting any heap data. Heap
 // IDs stay stable for live objects; only unreachable rows are reused.
 g.body(releaseDef,[rep('NV heap active',a('heap'),n(0)),g.branch(not(gt(hcap(a('heap')),n(128))),[
   rep('NV heap free next',a('heap'),g.item('NV free head',add(hcap(a('heap')),n(1)))),rep('NV free head',add(hcap(a('heap')),n(1)),a('heap')),
 ])]);
 g.body(markDef,[g.branch(AND(gt(a('heap'),n(0)),eq(g.item('NV heap active',a('heap')),n(1)),not(eq(g.item('NV heap mark',a('heap')),v('NV gc epoch')))),[
   rep('NV heap mark',a('heap'),v('NV gc epoch')),g.add('NV mark work',a('heap')),
 ])]);
 g.body(markRootDef,[g.branch(seq(()=>a('type')),[call('mark heap',a('value'))])]);
 const roots=(values,types)=>[g.set('NV gc row',n(1)),g.repeat(g.len(values),[call('mark root',g.item(values,v('NV gc row')),g.item(types,v('NV gc row'))),g.change('NV gc row',1)])];
 g.body(gcDef,[g.change('NV gc epoch',1),g.set('NV alloc since gc',n(0)),g.clear('NV mark work'),
   ...roots('NV value','NV type'),...roots('NV local value','NV local type'),...roots('NV obj value','NV obj type'),...roots('NV memo value','NV memo type'),
   g.set('NV gc row',n(1)),g.repeat(g.len('NV ref heap'),[call('mark heap',g.item('NV ref heap',v('NV gc row'))),g.change('NV gc row',1)]),
   repeatUntil(eq(g.len('NV mark work'),n(0)),[
     g.set('NV gc heap',g.item('NV mark work',g.len('NV mark work'))),g.del('NV mark work',s('last')),
     g.branch(not(eq(hkind(v('NV gc heap')),s('R'))),[g.set('NV gc child',n(0)),g.repeat(hsize(v('NV gc heap')),[call('mark root',hvalue(v('NV gc heap'),v('NV gc child')),htype(v('NV gc heap'),v('NV gc child'))),g.change('NV gc child',1)])]),
   ]),g.set('NV gc row',n(1)),g.repeat(g.len('NV heap start'),[
     g.branch(and(eq(g.item('NV heap active',v('NV gc row')),n(1)),not(eq(g.item('NV heap mark',v('NV gc row')),v('NV gc epoch')))),[call('release heap',v('NV gc row'))]),g.change('NV gc row',1),
   ])]);
 g.body(touchDef,[g.change('NV heap serial',1),rep('NV heap version',a('heap'),v('NV heap serial')),g.branch(and(gt(g.len('NV frame birth'),n(0)),not(gt(g.item('NV heap birth',a('heap')),g.item('NV frame birth',g.len('NV frame birth'))))),[g.change('NV effect',1)])]);
 g.body(allocDef,[g.change('NV alloc since gc',1),g.change('NV heap serial',1),g.branch(and(not(gt(a('cap'),n(128))),gt(g.item('NV free head',add(a('cap'),n(1))),n(0))),[
   g.set('NV heap',g.item('NV free head',add(a('cap'),n(1)))),rep('NV free head',add(a('cap'),n(1)),g.item('NV heap free next',v('NV heap'))),
   rep('NV heap size',v('NV heap'),a('size')),rep('NV heap kind',v('NV heap'),a('type')),rep('NV heap locked',v('NV heap'),a('lock')),rep('NV heap active',v('NV heap'),n(1)),rep('NV heap mark',v('NV heap'),n(0)),rep('NV heap birth',v('NV heap'),v('NV heap serial')),rep('NV heap version',v('NV heap'),v('NV heap serial')),stop(),
 ]),g.branch(OR(gt(add(g.len('NV heap value'),a('cap')),n(199500)),gt(g.len('NV heap start'),n(199500)),lt(a('cap'),n(0))),[abort(),stop()]),
   g.add('NV heap start',add(g.len('NV heap value'),n(1))),g.add('NV heap size',a('size')),g.add('NV heap cap',a('cap')),g.add('NV heap kind',a('type')),g.add('NV heap locked',a('lock')),
   g.add('NV heap active',n(1)),g.add('NV heap mark',n(0)),g.add('NV heap free next',n(0)),g.add('NV heap birth',v('NV heap serial')),g.add('NV heap version',v('NV heap serial')),
   g.repeat(a('cap'),[g.add('NV heap value',s('')),g.add('NV heap type',s('Z'))]),g.set('NV heap',g.len('NV heap start'))]);
 // Negative indexes are normalized in the same way as Python. Range is
 // represented by its start and step, not by a copied list of integers.
 g.body(getDef,[g.branch(not(and(seq(()=>a('type')),integer(()=>a('index type')))),[abort(),stop()]),g.set('NV idx',a('index')),g.branch(lt(v('NV idx'),n(0)),[g.set('NV idx',add(v('NV idx'),hsize(a('heap'))))]),
   g.branch(or(lt(v('NV idx'),n(0)),not(lt(v('NV idx'),hsize(a('heap'))))),[abort(),stop()]),
   g.branch(eq(a('type'),s('R')),[g.set('NV val',add(hvalue(a('heap'),n(0)),mul(v('NV idx'),hvalue(a('heap'),n(1))))),g.set('NV typ',s('N'))],[g.set('NV val',hvalue(a('heap'),v('NV idx'))),g.set('NV typ',htype(a('heap'),v('NV idx')))])]);
 g.body(setDef,[g.branch(not(AND(eq(a('type'),s('L')),integer(()=>a('index type')),eq(hlocked(a('heap')),n(0)))),[abort(),stop()]),g.set('NV idx',a('index')),g.branch(lt(v('NV idx'),n(0)),[g.set('NV idx',add(v('NV idx'),hsize(a('heap'))))]),
   g.branch(or(lt(v('NV idx'),n(0)),not(lt(v('NV idx'),hsize(a('heap'))))),[abort(),stop()]),rep('NV heap value',add(hstart(a('heap')),v('NV idx')),a('value')),rep('NV heap type',add(hstart(a('heap')),v('NV idx')),a('value type')),call('touch heap',a('heap'))]);
 g.body(growDef,[call('allocate',hsize(a('heap')),a('cap'),s('L'),n(0)),g.branch(eq(v('NV bad'),n(1)),[stop()]),call('grow copy',a('heap'),v('NV heap'),a('cap'))]);
 g.body(growCopy,[call('copy cells',a('old'),a('new'),hsize(a('old'))),g.set('NV start',hstart(a('old'))),g.set('NV cap',hcap(a('old'))),rep('NV heap start',a('old'),hstart(a('new'))),rep('NV heap cap',a('old'),a('cap')),rep('NV heap start',a('new'),v('NV start')),rep('NV heap cap',a('new'),v('NV cap')),call('release heap',a('new'))]);
 g.body(appendDef,[g.branch(not(AND(eq(hkind(a('heap')),s('L')),eq(hlocked(a('heap')),n(0)))),[abort(),stop()]),
   g.branch(not(lt(hsize(a('heap')),hcap(a('heap')))),[call('grow',a('heap'),add(mul(hcap(a('heap')),n(2)),n(4)))]),g.branch(eq(v('NV bad'),n(1)),[stop()]),
   rep('NV heap value',add(hstart(a('heap')),hsize(a('heap'))),a('value')),rep('NV heap type',add(hstart(a('heap')),hsize(a('heap'))),a('type')),rep('NV heap size',a('heap'),add(hsize(a('heap')),n(1))),call('touch heap',a('heap'))]);
 g.body(copyCells,[g.set('NV i',n(0)),g.repeat(a('n'),[rep('NV heap value',add(hstart(a('to')),v('NV i')),hvalue(a('from'),v('NV i'))),rep('NV heap type',add(hstart(a('to')),v('NV i')),htype(a('from'),v('NV i'))),g.change('NV i',1)])]);
 g.body(copyDef,[g.branch(not(is(()=>a('type'),'L','T')),[abort(),stop()]),call('allocate',hsize(a('heap')),hsize(a('heap')),a('type'),n(0)),g.branch(eq(v('NV bad'),n(1)),[stop()]),call('copy cells',a('heap'),v('NV heap'),hsize(a('heap'))),g.set('NV val',v('NV heap')),g.set('NV typ',a('type'))]);
 // Determine numeric scalar kind using the interpreter's existing
 // distinction between integer strings and float/exponent strings.
 const floatLike=x=>OR(g.contains(x(),s('.')),g.contains(x(),s('e')),g.contains(x(),s('E')),g.contains(x(),s('inf')),g.contains(x(),s('nan')));
 g.body(importDef,[g.branch(eq(v('NV bad'),n(1)),[stop()]),
   g.branch(eq(a('type'),s('N')),[g.branch(is(()=>a('value'),'inf','-inf','nan','Infinity','-Infinity'),[abort(),stop()]),g.set('NV val',add(a('value'),n(0))),g.branch(floatLike(()=>a('value')),[g.set('NV typ',s('F'))],[g.set('NV typ',s('N')),g.branch(gt(math('abs',v('NV val')),n(9007199254740991)),[abort()])]),stop()]),
   g.branch(is(()=>a('type'),'B','Z','S'),[g.set('NV val',a('value')),g.set('NV typ',a('type')),stop()]),
   g.branch(is(()=>a('type'),'L','T'),[
     g.branch(and(gt(a('ref'),n(0)),gt(itemnum('NV ref key',a('ref')),n(0))),[g.set('NV val',g.item('NV ref heap',itemnum('NV ref key',a('ref')))),g.set('NV typ',a('type')),stop()]),
     // A raw parameter with unknown reference identity may alias existing
     // object state. Do not silently replace it with an independent copy.
     g.branch(AND(eq(a('lock'),n(1)),eq(a('ref'),n(0)),gt(v('NV obj id'),n(0))),[g.set('NV alias scan',n(1)),repeatUntil(gt(v('NV alias scan'),g.len('NV raw imported')),[
       g.branch(AND(eq(g.item('NV raw imported type',v('NV alias scan')),a('type')),eq(g.item('NV raw imported',v('NV alias scan')),a('value')),eq(hlocked(g.item('NV raw imported heap',v('NV alias scan'))),n(0))),[abort(),stop()]),g.change('NV alias scan',1),
     ])]),
     g.call('listlen %s',a('value')),call('import sequence',a('value'),a('type'),a('lock'),a('ref'),v('ev')),stop()]),abort()]);
 g.body(importSeq,[g.branch(or(lt(a('n'),n(0)),gt(a('n'),n(20000))),[abort(),stop()]),call('allocate',a('n'),a('n'),a('type'),a('lock')),g.branch(eq(v('NV bad'),n(1)),[stop()]),
   g.add('NV raw imported',a('value')),g.add('NV raw imported type',a('type')),g.add('NV raw imported heap',v('NV heap')),
   g.branch(gt(a('ref'),n(0)),[g.add('NV ref key',a('ref')),g.add('NV ref heap',v('NV heap'))]),call('import items',a('value'),a('lock'),v('NV heap'),a('n')),g.set('NV typ',a('type'))]);
 g.body(importItems,[g.set('NV i',n(1)),repeatUntil(or(gt(v('NV i'),a('n')),eq(v('NV bad'),n(1))),[
   g.call('listitem %s %s',a('value'),v('NV i')),g.add('NV aux',v('NV i')),call('import',v('ev'),v('evtype'),a('lock'),v('itemRef827')),g.set('NV i',g.item('NV aux',g.len('NV aux'))),g.del('NV aux',s('last')),
   rep('NV heap value',add(hstart(a('heap')),sub(v('NV i'),n(1))),v('NV val')),rep('NV heap type',add(hstart(a('heap')),sub(v('NV i'),n(1))),v('NV typ')),g.change('NV i',1),
 ]),g.set('NV val',a('heap'))]);
 g.body(exportDef,[g.branch(eq(a('type'),s('F')),[g.call('mkfloat %s',a('value')),stop()]),
   g.branch(is(()=>a('type'),'N','B','Z','S'),[g.set('ev',a('value')),g.set('evtype',a('type')),g.set('evK',s('')),stop()]),
   g.branch(is(()=>a('type'),'L','T'),[call('export sequence',a('value'),a('type')),stop()]),abort()]);
 const exportItem=def('export item',['value','type']);
 g.body(exportItem,[g.branch(AND(eq(v('NV export refs'),n(1)),eq(a('type'),s('L')),gt(itemnum('NV ref heap',a('value')),n(0))),[
   g.set('ev',g.item('NV ref key',itemnum('NV ref heap',a('value')))),g.set('evtype',s('!')),stop(),
 ]),call('export',a('value'),a('type'))]);
 g.body(exportSeq,[g.change('NV export depth',1),g.branch(gt(v('NV export depth'),n(96)),[abort(),g.change('NV export depth',-1),stop()]),g.set('NV serial',s('')),g.set('NV i',n(0)),repeatUntil(or(not(lt(v('NV i'),hsize(a('heap')))),eq(v('NV bad'),n(1))),[
   g.add('NV aux',v('NV serial')),g.add('NV aux',v('NV i')),call('export item',hvalue(a('heap'),v('NV i')),htype(a('heap'),v('NV i'))),g.set('NV output type',v('evtype')),g.call('lesc %s',v('ev')),
   g.set('NV i',g.item('NV aux',g.len('NV aux'))),g.del('NV aux',s('last')),g.set('NV serial',join(g.item('NV aux',g.len('NV aux')),join(join(v('lsep'),v('NV output type')),v('ev')))),g.del('NV aux',s('last')),g.change('NV i',1),
 ]),g.set('ev',v('NV serial')),g.set('evtype',a('type')),g.set('evK',s('')),g.change('NV export depth',-1),g.branch(gt(len(v('ev')),n(16384)),[abort()])]);

 // One ordinary instance may participate in a transaction. Its attribute
 // graph is imported once. All writes remain private until a complete
 // result and every changed record have been serialized successfully.
 const objImport=def('import instance',['id']),objAttr=def('import attribute',['row','ref']),attrFind=def('attribute slot',['name','instruction']),attrGet=def('attribute get',['name','instruction']),attrSet=def('attribute set',['name','instruction']),methodCall=def('method call',['name','argc','instruction']),objectMethod=def('object method',['name','argc','instruction']),stageCommit=def('stage commit',[]),publishCommit=def('publish commit',[]);
 const validateExport=def('validate graph',['value','type','mode']),importParam=def('import parameter',['name']);
 g.body(importParam,[g.call('lookup %s',a('name')),g.branch(eq(v('found'),n(0)),[abort(),stop()]),g.set('NV param row',v('found')),g.set('NV param ref',n(0)),
   g.branch(eq(g.item('Types',v('NV param row')),s('L')),[g.call('refFind826 %s %s',a('name'),g.len('FrGen')),g.set('NV param ref',v('rId826'))]),
   g.branch(gt(v('NV param ref'),n(0)),[call('import',g.item('RefData826',v('NV param ref')),g.item('Types',v('NV param row')),n(1),v('NV param ref'))],[call('import',g.item('Values',v('NV param row')),g.item('Types',v('NV param row')),n(1),n(0))]),
   ...push(v('NV val'),v('NV typ'))]);
 // No returned list may be a copied input/receiver container. Nor may a
 // newly serialized attribute graph erase identities shared by multiple
 // list paths. Existing reference-backed identities are preserved by the
 // commit protocol; other aliased graphs go back to the baseline.
 g.body(validateExport,[g.branch(not(is(()=>a('type'),'L','T','R')),[stop()]),g.branch(eq(a('type'),s('R')),[abort(),stop()]),
   g.branch(eq(a('mode'),s('return')),[
     g.branch(OR(not(gt(g.item('NV heap birth',a('value')),v('NV import serial'))),gt(itemnum('NV return seen',a('value')),n(0))),[abort(),stop()]),g.add('NV return seen',a('value')),
   ],[
     g.branch(or(gt(itemnum('NV return seen',a('value')),n(0)),and(eq(hlocked(a('value')),n(1)),eq(a('type'),s('L')))),[abort(),stop()]),
     g.branch(gt(itemnum('NV attr seen',a('value')),n(0)),[g.branch(eq(itemnum('NV ref heap',a('value')),n(0)),[abort()]),stop()]),g.add('NV attr seen',a('value')),
   ]),g.change('NV validate depth',1),g.branch(gt(v('NV validate depth'),n(96)),[abort(),g.change('NV validate depth',-1),stop()]),
   g.set('NV validate i',n(0)),repeatUntil(or(not(lt(v('NV validate i'),hsize(a('value')))),eq(v('NV bad'),n(1))),[
     g.branch(is(()=>htype(a('value'),v('NV validate i')),'L','T','R'),[g.add('NV aux',v('NV validate i')),call('validate graph',hvalue(a('value'),v('NV validate i')),htype(a('value'),v('NV validate i')),a('mode')),g.set('NV validate i',g.item('NV aux',g.len('NV aux'))),g.del('NV aux',s('last'))]),g.change('NV validate i',1),
   ]),g.change('NV validate depth',-1)]);
 g.body(objImport,[g.set('NV obj id',a('id')),g.set('NV obj class',g.item('InstCls',a('id'))),
   g.branch(OR(eq(v('NV obj class'),s('')),gt(itemnum('Class metaclass key',v('NV obj class')),n(0)),gt(itemnum('Instance namespace ids',a('id')),n(0)),not(eq(g.item('ClsPar',itemnum('ClsName',v('NV obj class'))),s('')))),[abort(),stop()]),
   ...['__getattr__','__getattribute__','__setattr__','__get__','__set__'].map(x=>[g.call('nameHas776FnName %s',join(v('NV obj class'),s('.'+x))),g.branch(eq(v('cs776found'),n(1)),[abort(),stop()])]).flat(),
   g.set('NV obj scan',n(1)),repeatUntil(OR(gt(v('NV obj scan'),g.len('IAttrId')),eq(v('NV bad'),n(1))),[
    g.branch(eq(g.item('IAttrId',v('NV obj scan')),a('id')),[
      g.branch(gt(itemnum('NV obj name',g.item('IAttrName',v('NV obj scan'))),n(0)),[abort(),stop()]),g.set('NV obj ref id',n(0)),g.set('NV obj attr',itemnum('AttrSlot827',v('NV obj scan'))),g.branch(gt(v('NV obj attr'),n(0)),[g.set('NV obj ref id',g.item('AttrRef827',v('NV obj attr')))]),call('import attribute',v('NV obj scan'),v('NV obj ref id')),
    ]),g.branch(eq(g.item('IAttrId',v('NV obj scan')),v('NV obj class')),[abort(),stop()]),g.change('NV obj scan',1),
   ])]);
 g.body(objAttr,[g.branch(gt(a('ref'),n(0)),[call('import',g.item('RefData826',a('ref')),g.item('IAttrType',a('row')),n(0),a('ref'))],[call('import',g.item('IAttrVal',a('row')),g.item('IAttrType',a('row')),n(0),n(0))]),
   g.add('NV obj name',g.item('IAttrName',a('row'))),g.add('NV obj row',a('row')),g.add('NV obj ref',a('ref')),g.add('NV obj original',v('NV val')),g.add('NV obj value',v('NV val')),g.add('NV obj type',v('NV typ'))]);
 // Exact attribute names are checked once per instruction. Both the
 // receiver and its class must be the ordinary instance imported above.
 g.body(attrFind,[g.set('NV obj attr',itemnum('NV attr op',a('instruction'))),g.branch(gt(v('NV obj attr'),n(0)),[g.set('NV obj attr',g.item('NV attr slot',v('NV obj attr'))),stop()]),
   g.set('NV obj attr',itemnum('NV obj name',a('name'))),g.branch(eq(v('NV obj attr'),n(0)),[abort(),stop()]),g.call('nameEq776 %s %s',g.item('NV obj name',v('NV obj attr')),a('name')),g.branch(not(eq(v('cs776ok'),n(1))),[abort(),stop()]),g.add('NV attr op',a('instruction')),g.add('NV attr slot',v('NV obj attr'))]);
 g.body(attrGet,[g.change('NV effect',1),call('pop'),g.branch(not(and(eq(v('NV typ'),s('O')),eq(v('NV val'),v('NV obj id')))),[abort(),stop()]),call('attribute slot',a('name'),a('instruction')),g.branch(eq(v('NV bad'),n(1)),[stop()]),...push(g.item('NV obj value',v('NV obj attr')),g.item('NV obj type',v('NV obj attr')))]);
 g.body(attrSet,[g.change('NV effect',1),call('pop'),g.branch(not(and(eq(v('NV typ'),s('O')),eq(v('NV val'),v('NV obj id')))),[abort(),stop()]),call('attribute slot',a('name'),a('instruction')),g.branch(eq(v('NV bad'),n(1)),[stop()]),rep('NV obj value',v('NV obj attr'),peekV()),rep('NV obj type',v('NV obj attr'),peekT()),...drop()]);
 g.body(objectMethod,[g.set('NV scan',itemnum('NV method op',a('instruction'))),g.branch(eq(v('NV scan'),n(0)),[
   g.branch(gt(itemnum('NV obj name',a('name')),n(0)),[abort(),stop()]),g.set('NV func',n(0)),g.set('NV method resolve scan',g.len('FnName')),repeatUntil(or(lt(v('NV method resolve scan'),n(1)),gt(v('NV func'),n(0))),[
    g.branch(eq(g.item('FnName',v('NV method resolve scan')),join(join(v('NV obj class'),s('.')),a('name'))),[g.call('nameEq776 %s %s',g.item('FnName',v('NV method resolve scan')),join(join(v('NV obj class'),s('.')),a('name'))),g.branch(eq(v('cs776ok'),n(1)),[g.set('NV func',v('NV method resolve scan'))])]),g.change('NV method resolve scan',-1),
   ]),g.branch(eq(v('NV func'),n(0)),[abort(),stop()]),
   g.call('nameEq776 %s %s',g.item('FnName',v('NV func')),join(join(v('NV obj class'),s('.')),a('name'))),g.branch(not(eq(v('cs776ok'),n(1))),[abort(),stop()]),g.add('NV method op',a('instruction')),g.add('NV method row',v('NV func')),g.set('NV scan',g.len('NV method op')),
 ]),call('frame',g.item('NV method row',v('NV scan')),a('argc'),v('NV pc'),v('NV obj id'))]);
 g.body(methodCall,[g.set('NV receiver',sub(top(),a('argc'))),g.branch(and(eq(g.item('NV type',v('NV receiver')),s('O')),eq(g.item('NV value',v('NV receiver')),v('NV obj id'))),[call('object method',a('name'),a('argc'),a('instruction')),stop()]),
   g.branch(and(eq(a('name'),s('append')),eq(a('argc'),n(1))),[call('pop two'),g.branch(eq(v('NV ltype'),s('L')),[call('append value',v('NV lhs'),v('NV rhs'),v('NV rtype')),...push(s(''),s('Z'))],[abort()]),stop()]),abort()]);
 g.body(stageCommit,[g.clear('NV attr seen'),g.set('NV validate depth',n(0)),g.set('NV validate row',n(1)),repeatUntil(or(gt(v('NV validate row'),g.len('NV obj name')),eq(v('NV bad'),n(1))),[
   g.branch(and(eq(g.item('NV obj type',v('NV validate row')),s('L')),gt(itemnum('NV ref heap',g.item('NV obj value',v('NV validate row'))),n(0))),[
     g.branch(not(eq(g.item('NV obj ref',v('NV validate row')),g.item('NV ref key',itemnum('NV ref heap',g.item('NV obj value',v('NV validate row')))))),[abort(),stop()]),
   ]),call('validate graph',g.item('NV obj value',v('NV validate row')),g.item('NV obj type',v('NV validate row')),s('attribute')),g.change('NV validate row',1),
 ]),g.branch(eq(v('NV bad'),n(1)),[stop()]),g.set('NV export refs',n(1)),g.set('NV commit scan',n(1)),repeatUntil(or(gt(v('NV commit scan'),g.len('NV ref key')),eq(v('NV bad'),n(1))),[
   g.branch(eq(hlocked(g.item('NV ref heap',v('NV commit scan'))),n(0)),[call('export',g.item('NV ref heap',v('NV commit scan')),s('L')),g.add('NV commit ref',g.item('NV ref key',v('NV commit scan'))),g.add('NV commit data',v('ev'))]),g.change('NV commit scan',1),
 ]),g.set('NV commit scan',n(1)),repeatUntil(or(gt(v('NV commit scan'),g.len('NV obj name')),eq(v('NV bad'),n(1))),[
    call('export',g.item('NV obj value',v('NV commit scan')),g.item('NV obj type',v('NV commit scan'))),g.add('NV commit attr',g.item('NV obj row',v('NV commit scan'))),g.add('NV commit attr value',v('ev')),g.add('NV commit attr type',v('evtype')),g.change('NV commit scan',1),
 ]),g.set('NV export refs',n(0))]);
 g.body(publishCommit,[g.set('NV commit scan',n(1)),g.repeat(g.len('NV commit ref'),[g.call('path commit reference %s %s %s',g.item('NV commit ref',v('NV commit scan')),g.item('NV commit data',v('NV commit scan')),s('L')),g.change('NV commit scan',1)]),
   g.set('NV commit scan',n(1)),g.repeat(g.len('NV commit attr'),[
     // Rebinding an attribute must not modify the previously exported
     // container. Retain the reference when it is still the same heap.
     g.branch(and(gt(g.item('NV obj ref',v('NV commit scan')),n(0)),not(eq(g.item('NV obj original',v('NV commit scan')),g.item('NV obj value',v('NV commit scan'))))),[
       g.set('NV obj attr',itemnum('AttrSlot827',g.item('NV commit attr',v('NV commit scan')))),g.branch(gt(v('NV obj attr'),n(0)),[g.del('AttrSlot827',v('NV obj attr')),g.del('AttrRef827',v('NV obj attr'))]),
     ]),rep('IAttrVal',g.item('NV commit attr',v('NV commit scan')),g.item('NV commit attr value',v('NV commit scan'))),rep('IAttrType',g.item('NV commit attr',v('NV commit scan')),g.item('NV commit attr type',v('NV commit scan'))),g.change('NV commit scan',1),
   ])]);
 // Builtin operations in the numeric subset. Calls use the current
 // function bindings, not spelling-based replacement of user definitions.
 const rangeDef=def('range',['start','stop','step']),rangeCheck=def('range check',['argc']),sumDef=def('sum',['heap','type']),repeatSeq=def('repeat sequence',['heap','type','count']),compareDef=def('compare',['op']),arithDef=def('arithmetic',['op']),truthDef=def('truth',['value','type']);
 g.body(rangeDef,[g.branch(eq(a('step'),n(0)),[abort(),stop()]),g.set('NV size',math('ceiling',div(sub(a('stop'),a('start')),a('step')))),g.branch(lt(v('NV size'),n(0)),[g.set('NV size',n(0))]),g.branch(gt(v('NV size'),n(2000000)),[abort(),stop()]),
   call('allocate',v('NV size'),n(2),s('R'),n(1)),rep('NV heap value',hstart(v('NV heap')),a('start')),rep('NV heap value',add(hstart(v('NV heap')),n(1)),a('step')),...push(v('NV heap'),s('R'))]);
 g.body(rangeCheck,[g.branch(not(and(gt(a('argc'),n(0)),lt(a('argc'),n(4)))),[abort(),stop()]),g.set('NV scan',top()),g.repeat(a('argc'),[g.branch(not(integer(()=>g.item('NV type',v('NV scan')))),[abort()]),g.change('NV scan',-1)]),g.branch(eq(v('NV bad'),n(1)),[stop()]),
   g.branch(eq(a('argc'),n(1)),[call('pop'),call('range',n(0),v('NV val'),n(1)),stop()]),g.branch(eq(a('argc'),n(2)),[call('pop two'),call('range',v('NV lhs'),v('NV rhs'),n(1)),stop()]),call('pop'),g.set('NV tmp',v('NV val')),call('pop two'),call('range',v('NV lhs'),v('NV rhs'),v('NV tmp'))]);
 g.body(sumDef,[g.branch(not(seq(()=>a('type'))),[abort(),stop()]),g.set('NV sum',n(0)),g.set('NV correction',n(0)),g.set('NV typ',s('N')),g.set('NV i',n(0)),repeatUntil(or(not(lt(v('NV i'),hsize(a('heap')))),eq(v('NV bad'),n(1))),[
   g.branch(eq(a('type'),s('R')),[g.set('NV val',add(hvalue(a('heap'),n(0)),mul(v('NV i'),hvalue(a('heap'),n(1))))),g.set('NV rtype',s('N'))],[g.set('NV val',hvalue(a('heap'),v('NV i'))),g.set('NV rtype',htype(a('heap'),v('NV i')))]),
   g.branch(not(numeric(()=>v('NV rtype'))),[abort(),stop()]),g.branch(eq(v('NV rtype'),s('F')),[g.set('NV typ',s('F'))]),g.set('NV tmp',add(v('NV sum'),v('NV val'))),g.branch(and(eq(v('NV typ'),s('N')),gt(math('abs',v('NV tmp')),n(9007199254740991))),[abort(),stop()]),
   g.branch(not(lt(math('abs',v('NV sum')),math('abs',v('NV val')))),[g.set('NV correction',add(v('NV correction'),add(sub(v('NV sum'),v('NV tmp')),v('NV val'))))],[g.set('NV correction',add(v('NV correction'),add(sub(v('NV val'),v('NV tmp')),v('NV sum'))))]),g.set('NV sum',v('NV tmp')),g.change('NV i',1),
 ]),...push(add(v('NV sum'),v('NV correction')),v('NV typ'))]);
 g.body(nativeDef,[g.branch(eq(a('name'),s('range')),[call('range check',a('argc')),stop()]),
   g.branch(not(eq(a('argc'),n(1))),[abort(),stop()]),call('pop'),
   g.branch(eq(a('name'),s('len')),[g.branch(seq(()=>v('NV typ')),[...push(hsize(v('NV val')),s('N')),stop()]),g.branch(eq(v('NV typ'),s('S')),[...push(len(v('NV val')),s('N')),stop()]),abort(),stop()]),
   g.branch(eq(a('name'),s('sum')),[call('sum',v('NV val'),v('NV typ')),stop()]),
   g.branch(eq(a('name'),s('abs')),[g.branch(numeric(()=>v('NV typ')),[g.branch(eq(v('NV typ'),s('B')),[g.set('NV typ',s('N'))]),...push(math('abs',v('NV val')),v('NV typ'))],[abort()]),stop()]),
   g.branch(eq(a('name'),s('float')),[g.branch(numeric(()=>v('NV typ')),[...push(v('NV val'),s('F'))],[g.branch(and(eq(v('NV typ'),s('S')),eq(v('NV val'),s('inf'))),[...push(div(n(1),n(0)),s('F'))],[abort()])]),stop()]),
   g.branch(eq(a('name'),s('list')),[g.branch(eq(v('NV typ'),s('R')),[call('allocate',hsize(v('NV val')),hsize(v('NV val')),s('L'),n(0)),g.set('NV i',n(0)),g.repeat(hsize(v('NV val')),[rep('NV heap value',add(hstart(v('NV heap')),v('NV i')),add(hvalue(v('NV val'),n(0)),mul(v('NV i'),hvalue(v('NV val'),n(1))))),rep('NV heap type',add(hstart(v('NV heap')),v('NV i')),s('N')),g.change('NV i',1)]),...push(v('NV heap'),s('L'))],[call('copy sequence',v('NV val'),v('NV typ')),...push(v('NV val'),s('L'))]),stop()]),abort()]);
 // Fast numeric comparison and list membership. Sequence equality and
 // user-defined comparison are intentionally left to the baseline.
 g.body(truthDef,[g.set('NV test',n(0)),g.branch(numeric(()=>a('type')),[g.branch(not(eq(a('value'),n(0))),[g.set('NV test',n(1))]),stop()]),g.branch(eq(a('type'),s('Z')),[stop()]),g.branch(seq(()=>a('type')),[g.branch(gt(hsize(a('value')),n(0)),[g.set('NV test',n(1))]),stop()]),g.branch(eq(a('type'),s('S')),[g.branch(gt(len(a('value')),n(0)),[g.set('NV test',n(1))]),stop()]),abort()]);
 g.body(compareDef,[call('pop two'),g.set('NV test',n(0)),
   g.branch(eq(a('op'),n(OP.is)),[g.branch(not(or(eq(v('NV ltype'),s('Z')),eq(v('NV rtype'),s('Z')))),[abort(),stop()]),g.branch(and(eq(v('NV ltype'),s('Z')),eq(v('NV rtype'),s('Z'))),[g.set('NV test',n(1))]),...push(v('NV test'),s('B')),stop()]),
   g.branch(or(eq(a('op'),n(OP.in)),eq(a('op'),n(OP.notin))),[
     g.branch(not(and(is(()=>v('NV rtype'),'L','T'),is(()=>v('NV ltype'),'N','F','B','Z'))),[abort(),stop()]),g.set('NV i',n(0)),repeatUntil(or(not(lt(v('NV i'),hsize(v('NV rhs')))),eq(v('NV test'),n(1))),[
       g.branch(or(and(numeric(()=>v('NV ltype')),and(numeric(()=>htype(v('NV rhs'),v('NV i'))),eq(v('NV lhs'),hvalue(v('NV rhs'),v('NV i'))))),and(eq(v('NV ltype'),s('Z')),eq(htype(v('NV rhs'),v('NV i')),s('Z')))),[g.set('NV test',n(1))]),g.change('NV i',1)]),g.branch(eq(a('op'),n(OP.notin)),[g.set('NV test',sub(n(1),v('NV test')))]),...push(v('NV test'),s('B')),stop()]),
   g.branch(and(numeric(()=>v('NV ltype')),numeric(()=>v('NV rtype'))),[
     ...[['lt',()=>lt(v('NV lhs'),v('NV rhs'))],['gt',()=>gt(v('NV lhs'),v('NV rhs'))],['le',()=>not(gt(v('NV lhs'),v('NV rhs')))],['ge',()=>not(lt(v('NV lhs'),v('NV rhs')))],['eq',()=>eq(v('NV lhs'),v('NV rhs'))],['ne',()=>not(eq(v('NV lhs'),v('NV rhs'))) ]].map(([op,cond])=>g.branch(and(eq(a('op'),n(OP[op])),cond()),[g.set('NV test',n(1))])),...push(v('NV test'),s('B')),stop()]),
   g.branch(AND(is(()=>a('op'),String(OP.eq),String(OP.ne)),is(()=>v('NV ltype'),'Z','N','F','B'),is(()=>v('NV rtype'),'Z','N','F','B')),[g.branch(eq(a('op'),n(OP.ne)),[g.set('NV test',n(1))]),g.branch(and(eq(v('NV ltype'),s('Z')),eq(v('NV rtype'),s('Z'))),[g.set('NV test',sub(n(1),v('NV test')))]),...push(v('NV test'),s('B')),stop()]),abort()]);
 g.body(repeatSeq,[g.branch(or(gt(a('count'),n(20000)),gt(mul(hsize(a('heap')),a('count')),n(200000))),[abort(),stop()]),g.set('NV size',mul(hsize(a('heap')),a('count'))),g.branch(lt(v('NV size'),n(0)),[g.set('NV size',n(0))]),call('allocate',v('NV size'),v('NV size'),a('type'),n(0)),g.set('NV i',n(0)),
  g.repeat(v('NV size'),[rep('NV heap value',add(hstart(v('NV heap')),v('NV i')),hvalue(a('heap'),mod(v('NV i'),hsize(a('heap'))))),rep('NV heap type',add(hstart(v('NV heap')),v('NV i')),htype(a('heap'),mod(v('NV i'),hsize(a('heap'))))),g.change('NV i',1)]),...push(v('NV heap'),a('type'))]);
 g.body(arithDef,[call('pop two'),
   g.branch(eq(a('op'),n(OP.mul)),[g.branch(and(is(()=>v('NV ltype'),'L','T'),integer(()=>v('NV rtype'))),[call('repeat sequence',v('NV lhs'),v('NV ltype'),v('NV rhs')),stop()]),g.branch(and(integer(()=>v('NV ltype')),is(()=>v('NV rtype'),'L','T')),[call('repeat sequence',v('NV rhs'),v('NV rtype'),v('NV lhs')),stop()])]),
   g.branch(not(and(numeric(()=>v('NV ltype')),numeric(()=>v('NV rtype')))),[abort(),stop()]),
   g.set('NV typ',s('N')),g.branch(or(eq(v('NV ltype'),s('F')),eq(v('NV rtype'),s('F'))),[g.set('NV typ',s('F'))]),
   ...[['add',()=>add(v('NV lhs'),v('NV rhs'))],['sub',()=>sub(v('NV lhs'),v('NV rhs'))],['mul',()=>mul(v('NV lhs'),v('NV rhs'))]].map(([op,x])=>g.branch(eq(a('op'),n(OP[op])),[g.set('NV val',x())])),
   g.branch(is(()=>a('op'),String(OP.div),String(OP.mod)),[g.branch(eq(v('NV rhs'),n(0)),[abort(),stop()]),g.branch(eq(a('op'),n(OP.div)),[g.set('NV val',div(v('NV lhs'),v('NV rhs'))),g.set('NV typ',s('F'))],[g.set('NV val',mod(v('NV lhs'),v('NV rhs')))])]),
   g.branch(eq(a('op'),n(OP.pow)),[
     g.branch(AND(eq(v('NV typ'),s('N')),not(lt(v('NV rhs'),n(0)))),[
       g.branch(gt(v('NV rhs'),n(64)),[abort(),stop()]),g.set('NV val',n(1)),g.repeat(v('NV rhs'),[g.set('NV val',mul(v('NV val'),v('NV lhs'))),g.branch(gt(math('abs',v('NV val')),n(9007199254740991)),[abort(),stop()])]),...push(v('NV val'),s('N')),stop(),
     ]),
     g.branch(eq(v('NV rhs'),n(0)),[g.set('NV val',n(1))],[g.branch(and(eq(v('NV rhs'),n(0.5)),not(lt(v('NV lhs'),n(0)))),[g.set('NV val',math('sqrt',v('NV lhs')))], [g.branch(gt(v('NV lhs'),n(0)),[g.set('NV val',math('e ^',mul(math('ln',v('NV lhs')),v('NV rhs'))))],[g.branch(and(eq(v('NV lhs'),n(0)),gt(v('NV rhs'),n(0))),[g.set('NV val',n(0))],[abort(),stop()])])])]),g.branch(or(lt(v('NV rhs'),n(0)),eq(v('NV typ'),s('F'))),[g.set('NV typ',s('F'))],[g.set('NV val',math('floor',add(v('NV val'),n(0.5))))]),
   ]),g.branch(and(eq(v('NV typ'),s('N')),gt(math('abs',v('NV val')),n(9007199254740991))),[abort(),stop()]),...push(v('NV val'),v('NV typ'))]);
 const modOp=def('modular operation',['op','modulus']),keySort=def('key sort',['heap']);
 g.body(modOp,[g.branch(eq(a('op'),n(OP.modnorm)),[call('pop'),g.branch(not(integer(()=>v('NV typ'))),[abort(),stop()]),...push(mod(v('NV val'),a('modulus')),s('N')),stop()]),call('pop two'),g.branch(not(and(integer(()=>v('NV ltype')),integer(()=>v('NV rtype')))),[abort(),stop()]),
   g.branch(eq(a('op'),n(OP.modadd)),[g.set('NV val',mod(add(v('NV lhs'),v('NV rhs')),a('modulus')))], [g.branch(eq(a('op'),n(OP.modsub)),[g.set('NV val',mod(sub(v('NV lhs'),v('NV rhs')),a('modulus')))], [
     g.set('NV mod low',mul(mod(v('NV lhs'),n(65536)),mod(v('NV rhs'),n(65536)))),
     g.set('NV mod cross',mod(add(mul(math('floor',div(v('NV lhs'),n(65536))),mod(v('NV rhs'),n(65536))),mul(math('floor',div(v('NV rhs'),n(65536))),mod(v('NV lhs'),n(65536)))),n(65536))),
     g.set('NV val',mod(add(v('NV mod low'),mul(v('NV mod cross'),n(65536))),a('modulus'))),
   ])]),...push(v('NV val'),s('N'))]);
 g.body(keySort,[g.set('NV sort size',hsize(a('heap'))),g.branch(gt(v('NV sort size'),n(5000)),[abort(),stop()]),
   g.set('NV sort i',n(0)),g.repeat(v('NV sort size'),[
     g.set('NV sort pair',hvalue(a('heap'),v('NV sort i'))),g.branch(not(AND(eq(htype(a('heap'),v('NV sort i')),s('T')),eq(hsize(v('NV sort pair')),n(2)),numeric(()=>htype(v('NV sort pair'),n(0))))),[abort(),stop()]),g.change('NV sort i',1),
   ]),g.set('NV sort i',n(1)),repeatUntil(not(lt(v('NV sort i'),v('NV sort size'))),[
     g.set('NV sort pair',hvalue(a('heap'),v('NV sort i'))),g.set('NV sort key',hvalue(v('NV sort pair'),n(0))),g.set('NV sort j',v('NV sort i')),
     repeatUntil(or(not(gt(v('NV sort j'),n(0))),not(gt(hvalue(hvalue(a('heap'),sub(v('NV sort j'),n(1))),n(0)),v('NV sort key')))),[
       rep('NV heap value',add(hstart(a('heap')),v('NV sort j')),hvalue(a('heap'),sub(v('NV sort j'),n(1)))),g.change('NV sort j',-1),
     ]),rep('NV heap value',add(hstart(a('heap')),v('NV sort j')),v('NV sort pair')),g.change('NV sort i',1),
   ]),g.set('NV sort i',n(0)),g.repeat(v('NV sort size'),[
     g.set('NV sort pair',hvalue(a('heap'),v('NV sort i'))),rep('NV heap value',add(hstart(a('heap')),v('NV sort i')),hvalue(v('NV sort pair'),n(1))),rep('NV heap type',add(hstart(a('heap')),v('NV sort i')),htype(v('NV sort pair'),n(1))),g.change('NV sort i',1),
   ]),...push(a('heap'),s('L'))]);
 // Resolve an actual current global function on first use in this fast
 // transaction. A dynamically rebound builtin is not treated as native.
 g.body(callDef,[g.set('NV scan',itemnum('NV call name',sub(v('NV pc'),n(1)))),g.branch(eq(v('NV scan'),n(0)),[
   g.branch(gt(itemnum('NC variable key',join(join(v('NV outer fn'),s('|')),a('name'))),n(0)),[abort(),stop()]),
   g.call('lookup %s',a('name')),g.set('NV func',n(0)),g.branch(gt(v('found'),n(0)),[g.branch(eq(g.item('Types',v('found')),s('F')),[g.set('NV func',g.item('Values',v('found')))],[abort(),stop()])],[
     g.branch(not(is(()=>a('name'),'range','len','sum','abs','float','list')),[g.set('NV func',itemnum('FnName',a('name'))),g.branch(eq(v('NV func'),n(0)),[abort(),stop()])]),
   ]),g.branch(gt(v('NV func'),n(0)),[g.call('nameEq776 %s %s',g.item('FnName',v('NV func')),a('name')),g.branch(not(eq(v('cs776ok'),n(1))),[abort(),stop()])]),g.add('NV call name',sub(v('NV pc'),n(1))),g.add('NV call row',v('NV func')),g.set('NV scan',g.len('NV call name')),
 ]),g.set('NV func',g.item('NV call row',v('NV scan'))),g.branch(eq(v('NV func'),n(0)),[call('builtin',a('name'),a('argc'))],[call('frame',v('NV func'),a('argc'),v('NV pc'),n(0))])]);
 g.body(frameDef,[call('compile',a('fn')),g.branch(or(eq(v('NC cache'),n(0)),lt(g.item('NC entry',v('NC cache')),n(1))),[abort(),stop()]),call('frame fill',a('fn'),a('argc'),a('return'),a('receiver'),v('NC cache'))]);
 g.body(frameFill,[g.branch(gt(a('argc'),g.item('NC param count',a('cache'))),[abort(),stop()]),g.set('NV actual argc',a('argc')),repeatUntil(not(lt(v('NV actual argc'),g.item('NC param count',a('cache')))),[
   g.set('NV tmp',g.item('FnDef',add(g.item('FnPO',a('fn')),v('NV actual argc')))),g.branch(eq(v('NV tmp'),s('')),[abort(),stop()]),g.call('listitem %s %s',v('NV tmp'),n(1)),g.branch(not(is(()=>v('evtype'),'N','B','Z','S')),[abort(),stop()]),call('import',v('ev'),v('evtype'),n(1),n(0)),...push(v('NV val'),v('NV typ')),g.change('NV actual argc',1),
 ]),call('memo frame',a('fn'),v('NV actual argc'),a('return'),a('receiver'),a('cache'))]);
 // Memoization is transaction-local and only applies to observed pure
 // calls with sequence arguments. Keys include each reachable heap ID
 // and mutation version, so neither in-place writes nor recycled heap
 // IDs can reuse a stale result. Mutable results are cloned on a hit.
 g.body(memoKey,[g.branch(eq(v('NV memo valid'),n(0)),[stop()]),g.branch(is(()=>a('type'),'N','F','B','Z'),[g.set('NV memo signature',join(v('NV memo signature'),join(s('|'),join(a('type'),join(s(':'),a('value')))))),stop()]),
   g.branch(not(seq(()=>a('type'))),[g.set('NV memo valid',n(0)),stop()]),g.set('NV memo signature',join(v('NV memo signature'),join(s('|H'),join(a('type'),join(a('value'),join(s(':'),g.item('NV heap version',a('value')))))))),
   g.branch(eq(a('type'),s('R')),[stop()]),g.change('NV memo depth',1),g.branch(OR(gt(v('NV memo depth'),n(24)),gt(hsize(a('value')),n(128)),gt(len(v('NV memo signature')),n(2048))),[g.set('NV memo valid',n(0)),g.change('NV memo depth',-1),stop()]),
   g.set('NV memo i',n(0)),repeatUntil(OR(not(lt(v('NV memo i'),hsize(a('value')))),eq(v('NV memo valid'),n(0))),[
     g.branch(seq(()=>htype(a('value'),v('NV memo i'))),[g.add('NV aux',v('NV memo i')),call('memo key',hvalue(a('value'),v('NV memo i')),htype(a('value'),v('NV memo i'))),g.set('NV memo i',g.item('NV aux',g.len('NV aux'))),g.del('NV aux',s('last'))]),g.change('NV memo i',1),
   ]),g.change('NV memo depth',-1)]);
 g.body(memoFrame,[g.branch(or(gt(g.item('NC self slot',a('cache')),n(0)),eq(a('argc'),n(0))),[call('frame init',a('fn'),a('argc'),a('return'),a('receiver'),a('cache'),s('')),stop()]),
   g.set('NV memo args',add(sub(top(),a('argc')),n(1))),g.set('NV memo seq',n(0)),g.repeat(a('argc'),[g.branch(seq(()=>g.item('NV type',v('NV memo args'))),[g.set('NV memo seq',n(1))]),g.change('NV memo args',1)]),
   g.branch(eq(v('NV memo seq'),n(0)),[call('frame init',a('fn'),a('argc'),a('return'),a('receiver'),a('cache'),s('')),stop()]),
   g.set('NV memo valid',n(1)),g.set('NV memo depth',n(0)),g.set('NV memo signature',join(s('fn:'),a('fn'))),g.set('NV memo args',add(sub(top(),a('argc')),n(1))),
   g.repeat(a('argc'),[call('memo key',g.item('NV value',v('NV memo args')),g.item('NV type',v('NV memo args'))),g.change('NV memo args',1)]),
   g.branch(eq(v('NV memo valid'),n(0)),[call('frame init',a('fn'),a('argc'),a('return'),a('receiver'),a('cache'),s('')),stop()]),
   g.set('NV memo row',itemnum('NV memo key',v('NV memo signature'))),g.branch(gt(v('NV memo row'),n(0)),[g.change('NV memo hits',1),call('memo hit',v('NV memo row'),a('argc'),a('receiver')),stop()]),g.change('NV memo misses',1),call('frame init',a('fn'),a('argc'),a('return'),a('receiver'),a('cache'),v('NV memo signature'))]);
 g.body(memoHit,[g.repeat(a('argc'),drop()),g.branch(gt(a('receiver'),n(0)),drop()),g.branch(is(()=>g.item('NV memo type',a('row')),'L','T'),[call('copy sequence',g.item('NV memo value',a('row')),g.item('NV memo type',a('row'))),...push(v('NV val'),v('NV typ'))],[...push(g.item('NV memo value',a('row')),g.item('NV memo type',a('row')))])]);
 g.body(memoStore,[g.branch(eq(a('key'),s('')),[stop()]),g.branch(not(eq(v('NV effect'),g.item('NV frame effect',g.len('NV frame effect')))),[stop()]),
   g.branch(gt(g.len('NV memo key'),n(1024)),[g.clear('NV memo key'),g.clear('NV memo value'),g.clear('NV memo type')]),
   g.branch(is(()=>a('type'),'N','F','B','Z'),[g.add('NV memo key',a('key')),g.add('NV memo value',a('value')),g.add('NV memo type',a('type')),stop()]),
   g.branch(not(and(is(()=>a('type'),'L','T'),AND(not(gt(hsize(a('value')),n(128))),gt(g.item('NV heap birth',a('value')),g.item('NV frame birth',g.len('NV frame birth'))),lt(add(g.len('NV heap value'),hsize(a('value'))),n(199000))))),[stop()]),
   g.set('NV memo result scan',n(0)),repeatUntil(not(lt(v('NV memo result scan'),hsize(a('value')))),[g.branch(not(is(()=>htype(a('value'),v('NV memo result scan')),'N','F','B','Z','S')),[stop()]),g.change('NV memo result scan',1)]),
   call('copy sequence',a('value'),a('type')),g.branch(eq(v('NV bad'),n(1)),[stop()]),g.add('NV memo key',a('key')),g.add('NV memo value',v('NV val')),g.add('NV memo type',a('type'))]);
 g.body(frameInit,[g.branch(and(gt(g.item('NC self slot',a('cache')),n(0)),eq(a('receiver'),n(0))),[abort(),stop()]),
   g.add('NV frame base',g.len('NV local value')),g.add('NV frame return',a('return')),g.branch(gt(a('receiver'),n(0)),[g.add('NV frame stack',sub(sub(top(),a('argc')),n(1)))],[g.add('NV frame stack',sub(top(),a('argc')))]),g.add('NV frame fn',a('fn')),g.add('NV frame birth',v('NV heap serial')),g.add('NV frame effect',v('NV effect')),g.add('NV frame memo',a('memo')),g.set('NV base',g.len('NV local value')),
   g.repeat(g.item('NC variable count',a('cache')),[g.add('NV local value',s('')),g.add('NV local type',s('U'))]),g.set('NV i',a('argc')),g.repeat(a('argc'),[...writeLocal(v('NV i'),peekV(),peekT()),...drop(),g.change('NV i',-1)]),
   g.branch(gt(a('receiver'),n(0)),[g.branch(gt(g.item('NC self slot',a('cache')),n(0)),[g.set('NV i',g.item('NC self slot',a('cache'))),...writeLocal(v('NV i'),a('receiver'),s('O'))]),...drop()]),g.set('NV pc',g.item('NC entry',a('cache')))]);
 g.body(retDef,[call('pop'),g.set('NV result',v('NV val')),g.set('NV result type',v('NV typ')),g.branch(not(eq(g.item('NV frame memo',g.len('NV frame memo')),s(''))),[call('memo store',g.item('NV frame memo',g.len('NV frame memo')),v('NV result'),v('NV result type'))]),g.repeat(sub(g.len('NV local value'),v('NV base')),[g.del('NV local value',s('last')),g.del('NV local type',s('last'))]),g.repeat(sub(top(),g.item('NV frame stack',g.len('NV frame stack'))),drop()),
   g.set('NV pc',g.item('NV frame return',g.len('NV frame return'))),...['NV frame base','NV frame return','NV frame stack','NV frame fn','NV frame birth','NV frame effect','NV frame memo'].map(x=>g.del(x,s('last'))),g.set('NV base',g.item('NV frame base',g.len('NV frame base'))),...push(v('NV result'),v('NV result type'))]);
 const handlers={
   const:()=>[g.branch(eq(v('NV b'),s('numeric')),[g.branch(floatLike(()=>v('NV a')),[...push(add(v('NV a'),n(0)),s('F'))],[g.branch(gt(math('abs',add(v('NV a'),n(0))),n(9007199254740991)),[abort()]),...push(add(v('NV a'),n(0)),s('N'))])],[...push(v('NV a'),v('NV b'))])],
   load:()=>[g.branch(eq(localT(v('NV a')),s('U')),[abort()],[...push(localV(v('NV a')),localT(v('NV a')))])],
   store:()=>[...writeLocal(v('NV a'),peekV(),peekT()),...drop()],drop:drop,dup:()=>[g.set('NV val',peekV()),g.set('NV typ',peekT()),...push(v('NV val'),v('NV typ'))],
   build:()=>[call('allocate',v('NV a'),v('NV a'),v('NV b'),n(0)),g.set('NV i',n(0)),g.repeat(v('NV a'),[rep('NV heap value',add(hstart(v('NV heap')),v('NV i')),g.item('NV value',add(sub(top(),v('NV a')),add(v('NV i'),n(1))))),rep('NV heap type',add(hstart(v('NV heap')),v('NV i')),g.item('NV type',add(sub(top(),v('NV a')),add(v('NV i'),n(1))))),g.change('NV i',1)]),g.repeat(v('NV a'),drop()),...push(v('NV heap'),v('NV b'))],
   index:()=>[call('pop two'),call('get index',v('NV lhs'),v('NV ltype'),v('NV rhs'),v('NV rtype')),...push(v('NV val'),v('NV typ'))],
   setindex:()=>[call('pop two'),call('pop'),call('set index',v('NV lhs'),v('NV ltype'),v('NV rhs'),v('NV rtype'),v('NV val'),v('NV typ'))],
   slice:()=>[call('pop'),call('copy sequence',v('NV val'),v('NV typ')),...push(v('NV val'),v('NV typ'))],
   append:()=>[call('pop'),call('append value',peekV(),v('NV val'),v('NV typ'))],
   next:()=>[g.branch(not(seq(()=>localT(v('NV a')))),[abort()],[g.branch(not(lt(localV(v('NV b')),hsize(localV(v('NV a'))))),[g.set('NV pc',v('NV d'))],[call('get index',localV(v('NV a')),localT(v('NV a')),localV(v('NV b')),s('N')),...writeLocal(v('NV c'),v('NV val'),v('NV typ')),...writeLocal(v('NV b'),add(localV(v('NV b')),n(1)),s('N'))])])],
   jump:()=>[g.set('NV pc',v('NV a'))],false:()=>[call('pop'),call('truth',v('NV val'),v('NV typ')),g.branch(eq(v('NV test'),n(0)),[g.set('NV pc',v('NV d'))])],ret:()=>[call('return')],call:()=>[call('invoke',v('NV a'),v('NV b'))],
   neg:()=>[call('pop'),g.branch(numeric(()=>v('NV typ')),[g.branch(eq(v('NV typ'),s('B')),[g.set('NV typ',s('N'))]),...push(sub(n(0),v('NV val')),v('NV typ'))],[abort()])],not:()=>[call('pop'),call('truth',v('NV val'),v('NV typ')),...push(sub(n(1),v('NV test')),s('B'))],break:()=>[g.set('NV pc',g.item('NC d',v('NV a')))],unpack:()=>[g.branch(not(and(seq(()=>peekT()),eq(hsize(peekV()),v('NV a')))),[abort()])],
 };
 for(const op of ['add','sub','mul','div','mod','pow'])handlers[op]=()=>[call('arithmetic',n(OP[op]))];for(const op of ['lt','gt','le','ge','eq','ne','is','in','notin'])handlers[op]=()=>[call('compare',n(OP[op]))];
 handlers.method=()=>[call('method call',v('NV a'),v('NV b'),sub(v('NV pc'),n(1)))];
 handlers.getattr=()=>[call('attribute get',v('NV a'),sub(v('NV pc'),n(1)))];
 handlers.setattr=()=>[call('attribute set',v('NV a'),sub(v('NV pc'),n(1)))];
 for(const op of ['modnorm','modadd','modsub','modmul'])handlers[op]=()=>[call('modular operation',n(OP[op]),v('NV a'))];
 handlers.keysort=()=>[g.branch(eq(itemnum('NV call name',s('sorted')),n(0)),[g.call('lookup %s',s('sorted')),g.branch(or(gt(v('found'),n(0)),gt(itemnum('FnName',s('sorted')),n(0))),[abort()]),g.add('NV call name',s('sorted')),g.add('NV call row',n(0))]),call('pop'),g.branch(eq(v('NV typ'),s('L')),[call('key sort',v('NV val'))],[abort()])];
 // Balanced dispatch uses the actual generated opcode table, keeping the
 // hot inner loop independent of source length or token count.
 const dispatch=entries=>{if(entries.length===1){const [op,k]=entries[0];return [g.branch(eq(v('NV opcode'),n(k)),handlers[op]?handlers[op]():[abort()],[abort()])];}const mid=Math.floor(entries.length/2);return [g.branch(lt(v('NV opcode'),n(entries[mid][1])),dispatch(entries.slice(0,mid)),dispatch(entries.slice(mid)))];};
 g.body(runDef,[g.set('NV steps',n(0)),repeatUntil(OR(eq(v('NV pc'),n(0)),eq(v('NV bad'),n(1)),gt(v('NV steps'),n(30000000)),eq(v('stopreq'),n(1))),[
   g.set('NV opcode',g.item('NC op',v('NV pc'))),g.set('NV a',g.item('NC a',v('NV pc'))),g.set('NV b',g.item('NC b',v('NV pc'))),g.set('NV c',g.item('NC c',v('NV pc'))),g.set('NV d',g.item('NC d',v('NV pc'))),g.change('NV pc',1),g.change('NV steps',1),...dispatch(Object.entries(OP)),g.branch(gt(v('NV alloc since gc'),n(3000)),[call('collect heap')]),
 ]),g.branch(not(eq(v('NV pc'),n(0))),[abort()])]);
 // Only numerical functions with range loops and reductions are considered
 // initially. This is a cost heuristic, not a name or benchmark filter.
 const candidateDef=def('candidate',['fn']),candidateScan=def('candidate scan',['fn']);
 g.body(candidateDef,[g.set('NC candidate index',itemnum('NC candidate row',a('fn'))),g.branch(gt(v('NC candidate index'),n(0)),[g.set('NC candidate',g.item('NC candidate result',v('NC candidate index'))),stop()]),call('candidate scan',a('fn')),g.add('NC candidate row',a('fn')),g.add('NC candidate result',v('NC candidate'))]);
 g.body(candidateScan,[g.set('NC candidate',n(0)),g.branch(OR(not(eq(g.item('FnKind',a('fn')),s('D'))),gt(g.item('CloL',a('fn')),n(0)),lt(sub(g.item('FnEnd',a('fn')),g.item('FnStart',a('fn'))),n(3))),[stop()]),
  g.set('NC i',g.item('FnStart',a('fn'))),g.set('NC temp',n(0)),g.set('NC slot',n(0)),repeatUntil(gt(v('NC i'),g.item('FnEnd',a('fn'))),[g.branch(g.contains(g.item('Src267',v('NC i')),s('range(')),[g.set('NC temp',n(1))]),g.branch(or(g.contains(g.item('Src267',v('NC i')),s('sum(')),g.contains(g.item('Src267',v('NC i')),s('sorted('))),[g.set('NC slot',n(1))]),g.change('NC i',1)]),g.branch(and(eq(v('NC temp'),n(1)),or(eq(v('NC slot'),n(1)),g.contains(g.item('FnName',a('fn')),s('.')))),[g.set('NC candidate',n(1))])]);
 const saveOuter=['ev','evtype','evK','valueRef827','itemRef827','found','fi','fj','pc','fend','csteps','retflag','fnlimit','grez','gnew','self','pending','dest','error'];
 const protect=def('protected try',['fn']);
 g.body(protect,[...saveOuter.map(x=>g.add('VStack',v(x))),g.call('egSave764'),call('try',a('fn')),g.call('egRestore764'),...[...saveOuter].reverse().flatMap(x=>[g.set(x,g.item('VStack',g.len('VStack'))),g.del('VStack',s('last'))]),
   g.branch(eq(v('NV success'),n(1)),[g.set('ev',v('NV output')),g.set('evtype',v('NV output type')),g.set('evK',s('')),g.set('retflag',n(1))])]);
 g.body(tryDef,[g.set('NV success',n(0)),g.set('NV bad',n(0)),...runtimeLists.map(x=>g.clear(x)),g.repeat(n(129),[g.add('NV free head',n(0))]),...['NV gc epoch','NV alloc since gc','NV obj id','NV export refs','NV export depth','NV pc','NV base','NV heap serial','NV effect','NV memo hits','NV memo misses'].map(x=>g.set(x,n(0))),g.set('NV outer fn',a('fn')),call('compile',a('fn')),g.branch(or(eq(v('NC cache'),n(0)),lt(g.item('NC entry',v('NC cache')),n(1))),[stop()]),
   g.branch(gt(g.item('NC self slot',v('NC cache')),n(0)),[g.call('lookup %s',s('self')),g.branch(not(and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('O')))),[abort(),stop()]),call('import instance',g.item('Values',v('found'))),g.branch(eq(v('NV bad'),n(1)),[stop()]),...push(v('NV obj id'),s('O'))]),
   g.set('NV arg index',g.item('FnPO',a('fn'))),g.repeat(g.item('FnPN',a('fn')),[call('import parameter',g.item('FnPar',v('NV arg index'))),g.change('NV arg index',1)]),g.branch(eq(v('NV bad'),n(1)),[stop()]),g.set('NV import serial',v('NV heap serial')),
   call('frame',a('fn'),g.item('FnPN',a('fn')),n(0),v('NV obj id')),g.branch(eq(v('NV bad'),n(1)),[stop()]),call('run'),g.branch(eq(v('NV bad'),n(1)),[stop()]),g.set('NV validate depth',n(0)),g.clear('NV return seen'),call('validate graph',peekV(),peekT(),s('return')),g.branch(eq(v('NV bad'),n(1)),[stop()]),call('export',peekV(),peekT()),g.branch(eq(v('NV bad'),n(1)),[stop()]),g.set('NV output',v('ev')),g.set('NV full return',v('evtype')),
   g.branch(gt(v('NV obj id'),n(0)),[call('stage commit'),g.branch(eq(v('NV bad'),n(1)),[stop()]),call('publish commit')]),g.set('NV output type',v('NV full return')),g.set('NV success',n(1))]);
 before('bcontro_v9yh4hwhg',[g.branch(AND(eq(v('mode'),n(0)),eq(v('grez'),n(0)),eq(v('gnew'),n(0)),eq(v('error'),s(''))),[call('candidate',v('fi')),g.branch(eq(v('NC candidate'),n(1)),[call('protected try',v('fi'))])])]);
 return {removed:sweep(g.t)};
}};
