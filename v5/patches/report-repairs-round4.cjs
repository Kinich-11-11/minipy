'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round4',apply(p){
 const g=new Graph(p,'report-repairs-round4'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),
  eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),lt=(x,y)=>g.op('lt',x,y),
  and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),
  or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]}),
  not=x=>g.block('operator_not',{OPERAND:[2,x]}),
  add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y),mul=(x,y)=>g.op('multiply',x,y),div=(x,y)=>g.op('divide',x,y),mod=(x,y)=>g.op('mod',x,y),
  floor=x=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:['floor',null]}),
  len=x=>g.block('operator_length',{STRING:g.rep(x)}),letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)}),
  join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)}),
  itemnum=(k,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(k)),
  stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]}),
  fail=x=>g.call('fail %s',s(x)),
  push=x=>g.add('VStack',x),pop=k=>[g.set(k,g.item('VStack',g.len('VStack'))),g.del('VStack',s('last'))],
  tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i);
 const repl=(k,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(k));
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]), after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 const save=xs=>xs.map(x=>push(v(x))),restore=xs=>[...xs].reverse().flatMap(pop);
 const repeatUntil=(condition,seq)=>{const id=g.block('control_repeat_until',{CONDITION:[2,condition]});g.sub(id,seq);return id;};
 const resetList=x=>{g.gen.addList('Interpreter',x,[]);after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(x)]);};
 const variable=x=>g.gen.addVar('Interpreter',x,0);
 const result=(value,type)=>[g.set('ev',value),g.set('evtype',s(type)),g.set('evK',s(''))];
 const row=x=>itemnum('Compact list keys',x);
 // A large repetition of a single immutable value is stored as a default
 // and sparse overrides. Records are persistent: copying a list doesn't
 // mutate the original, while the existing alias machinery publishes
 // updated records to aliases.
 for(const x of ['Compact list keys','Compact list length','Compact list default','Compact list type','Compact list overrides'])resetList(x);
 const newRec='compact list record %s %s %s %s';
 g.body(g.define(newRec,['length','value','type','overrides']),[
   g.add('Compact list keys',join(s('@compact:'),add(g.len('Compact list keys'),n(1)))),
   g.add('Compact list length',a('length')),g.add('Compact list default',a('value')),g.add('Compact list type',a('type')),g.add('Compact list overrides',a('overrides')),
   ...result(g.item('Compact list keys',g.len('Compact list keys')),'L'),
 ]);
 const compactSet='compact list write %s %s %s %s %s';
 g.body(g.define(compactSet,['row','index','length','type','value']),[
   g.call('dsetv %s %s %s %s %s',g.item('Compact list overrides',a('row')),a('index'),s('N'),a('type'),a('value')),
   g.call(newRec,a('length'),g.item('Compact list default',a('row')),g.item('Compact list type',a('row')),v('ev')),
 ]);
 const compactGet='compact list read %s %s';
 g.body(g.define(compactGet,['row','index']),[
   g.set('itemRef827',n(0)),g.set('evK',s('')),
   g.call('dictFindNum791 %s %s %s',g.item('Compact list overrides',a('row')),a('index'),s('N')),
   g.branch(gt(v('dk791pos'),n(0)),[g.call('listitem %s %s',g.item('Compact list overrides',a('row')),add(v('dk791pos'),n(1))),stop()]),
   g.set('ev',g.item('Compact list default',a('row'))),g.set('evtype',g.item('Compact list type',a('row'))),
 ]);
 const compactRep='compact repetition %s %s';
 variable('compact repetition success');
 g.body(g.define(compactRep,['data','count']),[
   g.set('compact repetition success',n(0)),
   g.branch(and(gt(mul(len(a('data')),a('count')),n(16384)),and(gt(a('count'),n(0)),eq(mod(a('count'),n(1)),n(0)))),[
     g.call('listlen %s',a('data')),
     g.branch(eq(v('ev'),n(1)),[
       g.call('listitem %s %s',a('data'),n(1)),
       g.branch(or(or(eq(v('evtype'),s('N')),eq(v('evtype'),s('B'))),or(eq(v('evtype'),s('S')),or(eq(v('evtype'),s('Z')),eq(v('evtype'),s('J'))))),[
         g.call(newRec,a('count'),v('ev'),v('evtype'),s('')),g.set('compact repetition success',n(1)),g.set('lmOn',n(0)),stop(),
       ]),
     ]),
   ]),
   ...result(a('data'),'L'),
 ]);
 // Keep multiplication's original inputs intact when compact storage
 // does not apply. Only large immutable singleton repeats take this path.
 before('bdatase_63lxq8n2s',[g.branch(eq(v('lt2'),s('L')),[push(v('ev')),g.call(compactRep,a('leftval'),v('ev')),g.branch(eq(v('compact repetition success'),n(1)),[g.del('VStack',s('last')),stop()]),...pop('ev'),g.set('evtype',s('N'))])]);
 before('bdatase_6404s7jdy',[g.branch(eq(v('evtype'),s('L')),[g.call(compactRep,v('ev'),a('leftval')),g.branch(eq(v('compact repetition success'),n(1)),[stop()])])]);
 after(g.proc('listlen %s'),[g.branch(gt(row(a('s')),n(0)),[...result(g.item('Compact list length',row(a('s'))),'N'),stop()])]);
 after(g.proc('listitem %s %s'),[g.branch(gt(row(a('s')),n(0)),[g.call(compactGet,row(a('s')),a('idx')),stop()])]);
 after(g.proc('show756 %s %s'),[g.branch(and(eq(a('vt'),s('L')),gt(row(a('vv')),n(0))),[g.set('ev',join(join(s('[compact list; length='),g.item('Compact list length',row(a('vv')))),s(']'))),stop()])]);
 before('bdatase_i3gljx7qi',[g.branch(gt(row(a('s')),n(0)),[g.call(compactSet,row(a('s')),add(v('p11i'),n(1)),v('p11n'),a('vt'),a('vv')),stop()])]);
 before('bdatase_1g8sywl3x',[g.branch(gt(row(v('isRec')),n(0)),[
   g.call(compactSet,row(v('isRec')),add(v('isIdx'),n(1)),v('isLen'),v('isValT'),v('isVal')),
   g.call('assign %s %s %s',tok(a('lo')),v('ev'),s('L')),g.call('publish %s',tok(a('lo'))),
   g.set('ev',v('isVal')),g.set('evtype',v('isValT')),g.set('evK',s('')),stop(),
 ])]);
 // append takes a new persistent record with one extra element.
 for(const id of ['bcontro_1arb1mfru','v5:Interpreter:1523'])before(id,[g.branch(gt(row(v('xa')),n(0)),[
   g.call(compactSet,row(v('xa')),add(g.item('Compact list length',row(v('xa'))),n(1)),add(g.item('Compact list length',row(v('xa'))),n(1)),v('evtype'),v('ev')),
   g.call('assign %s %s %s',tok(a('lo')),v('ev'),s('L')),g.call('publish %s',tok(a('lo'))),...result(s(''),'Z'),stop(),
 ])]);
 // Accelerate two independent, integer additive updates in a large range
 // loop (one local accumulator and one ordinary instance attribute).
 // Only verified straight-line operations with no user callbacks or
 // observable intermediate bindings are eligible. Keep the normal loop
 // boundary, last loop variable, step budget, and context-manager exit.
 for(const x of ['range batch count','range batch start','range batch step','range batch last','range batch result','range batch receiver','range batch attr','range batch field','range batch value','range batch row','range batch index','range batch op','range batch delta','range batch sum'])variable(x);
 const integer=x=>and(eq(mod(x(),n(1)),n(0)),and(lt(x(),n(999999999999999)),gt(x(),n(-999999999999999))));
 const batch='range two additive updates %s';
 const safe=(type,row)=>and(eq(g.item(type,row()),s('N')),integer(()=>g.item(type==='Types'?'Values':'IAttrVal',row())));
 const noalias=()=>and(eq(g.len('AliasN'),n(0)),and(eq(g.len('AliasT'),n(0)),and(eq(g.len('CellKey'),n(0)),and(eq(g.len('SAN'),n(0)),eq(g.len('CpyN'),n(0))))));
 const current=()=>g.item('LoopValue',a('loop'));
 const delta=()=>g.item('LoopStep',a('loop'));
 const target=()=>g.item('LoopName',a('loop'));
 const bodyline=i=>g.item('Src267',add(g.item('LoopHead',a('loop')),n(i)));
 g.body(g.define(batch,['loop']),[
   g.branch(not(and(and(eq(g.item('LoopKind',a('loop')),s('for')),eq(g.item('LoopEnd',a('loop')),add(g.item('LoopHead',a('loop')),n(3)))),and(and(eq(v('mode'),n(0)),eq(v('speed'),n(1))),and(eq(v('cdepth'),n(0)),and(eq(v('error'),s('')),and(eq(v('running'),n(1)),and(eq(v('stopreq'),n(0)),noalias()))))))),[stop()]),
   g.branch(not(and(integer(current),integer(delta))),[stop()]),
   g.branch(eq(delta(),n(0)),[stop()]),
   g.set('range batch start',current()),g.set('range batch step',delta()),
   // ceil((stop-current)/step)-1 is the number of unexecuted iterations.
   g.set('range batch count',sub(g.block('operator_mathop',{NUM:g.rep(div(sub(g.item('LoopStop',a('loop')),current()),delta()))},{OPERATOR:['ceiling',null]}),n(1))),
   g.branch(not(and(gt(v('range batch count'),n(1000)),lt(add(v('steps'),mul(v('range batch count'),n(2))),n(499999)))),[stop()]),
   g.set('range batch last',add(current(),mul(v('range batch count'),delta()))),
   g.branch(not(integer(()=>v('range batch last'))),[stop()]),
   g.call('tokenize %s',bodyline(1)),
   g.branch(not(and(and(eq(g.len('Tok'),n(3)),eq(kind(n(1)),s('I'))),and(or(eq(tok(n(2)),s('+=')),eq(tok(n(2)),s('-='))),or(eq(kind(n(3)),s('I')),eq(kind(n(3)),s('N')))))),[stop()]),
   g.set('range batch op',tok(n(2))),g.call('lookup %s',tok(n(1))),g.set('range batch row',v('found')),
   g.branch(not(and(gt(v('range batch row'),n(0)),safe('Types',()=>v('range batch row')))),[stop()]),
   g.call('lookup %s',target()),g.set('range batch index',v('found')),
   g.branch(not(and(and(gt(v('range batch index'),n(0)),not(eq(v('range batch index'),v('range batch row')))),safe('Types',()=>v('range batch index')))),[stop()]),
   g.branch(eq(kind(n(3)),s('I')),[
     g.call('nameEq776 %s %s',tok(n(3)),target()),g.branch(not(eq(v('cs776ok'),n(1))),[stop()]),
     g.set('range batch sum',mul(v('range batch count'),div(add(add(current(),delta()),v('range batch last')),n(2)))),
   ],[
     g.branch(not(integer(()=>tok(n(3)))),[stop()]),g.set('range batch sum',mul(v('range batch count'),tok(n(3)))),
   ]),
   g.branch(eq(v('range batch op'),s('-=')),[g.set('range batch sum',sub(n(0),v('range batch sum')))]),
   g.set('range batch result',add(g.item('Values',v('range batch row')),v('range batch sum'))),
   g.branch(not(integer(()=>v('range batch result'))),[stop()]),
   g.call('tokenize %s',bodyline(2)),
   g.branch(not(and(and(eq(g.len('Tok'),n(5)),and(eq(kind(n(1)),s('I')),eq(tok(n(2)),s('.')))),and(and(eq(kind(n(3)),s('I')),or(eq(tok(n(4)),s('+=')),eq(tok(n(4)),s('-=')))),eq(kind(n(5)),s('N'))))),[stop()]),
   g.branch(not(integer(()=>tok(n(5)))),[stop()]),
   g.set('range batch delta',mul(tok(n(5)),v('range batch count'))),g.branch(eq(tok(n(4)),s('-=')),[g.set('range batch delta',sub(n(0),v('range batch delta')))]),
   g.set('range batch field',tok(n(3))),g.call('lookup %s',tok(n(1))),
   g.branch(not(and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('O')))),[stop()]),
   g.set('range batch receiver',g.item('Values',v('found'))),
   g.branch(gt(itemnum('PropertyNames827',v('range batch field')),n(0)),[stop()]),
   g.call('nameHas776FnName %s',join(g.item('InstCls',v('range batch receiver')),s('.__setattr__'))),
   g.branch(eq(v('cs776found'),n(1)),[stop()]),
   g.call('attrfind %s %s',g.item('InstCls',v('range batch receiver')),v('range batch field')),
   g.branch(gt(v('ev'),n(0)),[stop()]),
   g.call('attrfind %s %s',v('range batch receiver'),v('range batch field')),g.set('range batch attr',v('ev')),
   g.branch(not(and(gt(v('range batch attr'),n(0)),safe('IAttrType',()=>v('range batch attr')))),[stop()]),
   g.set('range batch value',add(g.item('IAttrVal',v('range batch attr')),v('range batch delta'))),
   g.branch(not(integer(()=>v('range batch value'))),[stop()]),
   repl('LoopValue',a('loop'),v('range batch last')),
   repl('Values',v('range batch index'),v('range batch last')),repl('Show',v('range batch index'),v('range batch last')),
   repl('Values',v('range batch row'),v('range batch result')),repl('Show',v('range batch row'),v('range batch result')),
   repl('IAttrVal',v('range batch attr'),v('range batch value')),
   g.set('steps',add(v('steps'),mul(v('range batch count'),n(2)))),
 ]);
 before('bcontro_1en4vtnvb',[g.call(batch,v('lc'))]);
 // Quoted comparison operators and delimiters are values, not tokens in
 // a chained comparison. Use the tokenizer's original kind throughout.
 for(const id of ['bcontro_h7tsdi152','bcontro_h8031o6fm','bcontro_h8mdgugvl','bcontro_hamzykjyx','bcontro_hatdyvkja','bcontro_hbc50n1l6','bcontro_hbut2i6jg','bcontro_hc12v0qd2','bcontro_hcn9rdoqw'])
   g.plug(id,'CONDITION',[2,and(not(eq(v('q8tokK'),s('S'))),b[id].inputs.CONDITION[1])]);
 // The loop boundary can be the final source line of a with suite.
 // Close after the boundary has decided whether this is the last
 // iteration, not immediately after the first execution of the body.
 after(g.proc('withclean753'),[g.branch(and(eq(v('error'),s('')),and(eq(v('retflag'),n(0)),and(gt(g.len('WithId'),n(0)),and(gt(g.len('LoopHead'),g.item('WithLoop',g.len('WithLoop'))),eq(v('pc'),g.item('LoopEnd',g.len('LoopEnd'))))))),[stop()])]);
 after('9U.;/[;9erGHXz_8Dp%S',[]);
 // boundary's top-level repeat is the final block in the procedure.
 after('y1jStl5:2x;_%.[{zd9o',[g.call('withclean753')]);
 // Pre-evaluated constructor argument tuples must keep the positional
 // name table aligned with their values and types. Otherwise *args
 // silently receives an empty tuple.
 after('bdatade_rvjcb1o5k',[g.clear('UArgN')]);
 after('bdataad_rgp7n2ah8',[g.add('UArgN',s(''))]);
 after('bdataad_nslqw0qja',[g.add('UArgN',s(''))]);
 // Lower async def / await to the interpreter's existing suspended frame
 // representation. The user Code list stays untouched. An await is a
 // yielded awaitable, and a resumed await-expression receives its result.
 for(const x of ['Async definition lines','Async indent stack','Async await id','Async await kind','Async await data','Async await value','Async await type',
  'Async task generator','Async task state','Async task deadline','Async task parent','Async task group','Async task waiting','Async task wait mode','Async task remaining','Async task send value','Async task send type','Async task result','Async task result type'])resetList(x);
 for(const x of ['async source line','async source indent','async source token','async source result','async source await','async indent text','async active','async wait serial','async current task','async task scan','async best task','async best deadline','async task count','async child scan','async child group','async result buffer','async parent','async awaitable','async arg tuple','async arg count','async await row','async epoch set','async epoch value','async epoch timer'])variable(x);
 const asyncLower='lower async source';
 g.body(g.define(asyncLower,[]),[
   g.set('async source line',n(1)),g.clear('Async indent stack'),
   g.repeat(g.len('Src267'),[
     g.call('tokenize %s',g.item('Src267',v('async source line'))),
     g.branch(gt(g.len('Tok'),n(0)),[
       g.set('async source indent',n(0)),g.set('async indent text',s('')),
       repeatUntil(not(eq(letter(add(v('async source indent'),n(1)),g.item('Src267',v('async source line'))),s(' '))),[
         g.change('async source indent',1),g.set('async indent text',join(v('async indent text'),s(' '))),
       ]),
       repeatUntil(or(eq(g.len('Async indent stack'),n(0)),gt(v('async source indent'),g.item('Async indent stack',g.len('Async indent stack')))),[g.del('Async indent stack',s('last'))]),
       g.set('async source await',n(0)),g.set('async source token',n(1)),
       g.branch(and(eq(tok(n(1)),s('async')),and(eq(kind(n(1)),s('I')),eq(tok(n(2)),s('def')))),[
         g.add('Async definition lines',v('async source line')),g.add('Async indent stack',v('async source indent')),
         g.set('async source token',n(2)),g.set('async source await',n(1)),
       ],[
         // Supported statement/assignment await forms; no replacement of
         // string contents or ordinary identifiers.
         g.branch(or(and(eq(tok(n(1)),s('await')),eq(kind(n(1)),s('I'))),and(eq(tok(n(2)),s('=')),and(eq(tok(n(3)),s('await')),eq(kind(n(3)),s('I'))))),[
           g.branch(eq(g.len('Async indent stack'),n(0)),[fail("SyntaxError: 'await' outside async function")],[
             g.branch(eq(tok(n(1)),s('await')),[repl('Tok',n(1),s('yield'))],[repl('Tok',n(3),s('yield'))]),
             g.set('async source await',n(1)),
           ]),
         ]),
       ]),
       g.branch(eq(v('async source await'),n(1)),[
         g.set('async source result',v('async indent text')),
         repeatUntil(gt(v('async source token'),g.len('Tok')),[
           g.call('srcTok263 %s',v('async source token')),
           g.set('async source result',join(join(v('async source result'),v('ev')),s(' '))),
           g.change('async source token',1),
         ]),
         repl('Src267',v('async source line'),v('async source result')),
       ]),
     ]),g.change('async source line',1),
   ]),
 ]);
 // Scan only if the source contains the relevant syntax. Source copying
 // and logical-line preprocessing have already run at this point.
 before('zRgew[w{XIH*qJJ_3bDL',[g.set('async active',n(0)),g.set('async epoch set',n(0)),g.branch(g.contains(g.block('data_listcontents',{},g.gen.LISTF('Src267')),s('async')),[g.call(asyncLower)])]);
 after('bcontro_4qun0vwbr',[g.branch(gt(itemnum('Async definition lines',v('pc')),n(0)),[repl('FnKind',g.len('FnKind'),s('G'))])]);
 g.plug('bcontro_2nkrcmhsw','CONDITION',[2,and(not(eq(tok(n(2)),s('asyncio'))),b['bcontro_2nkrcmhsw'].inputs.CONDITION[1])]);
 const timer=()=>g.block('sensing_timer');
 // Anchor the wall-clock timestamp once per run; fractional seconds and
 // the integer epoch otherwise come from unrelated clock origins.
 after('bproced_yzz9wauq4',[
   g.branch(eq(v('async epoch set'),n(0)),[g.set('async epoch value',v('zcAcc')),g.set('async epoch timer',timer()),g.set('async epoch set',n(1))]),
   g.set('zcAcc',add(v('async epoch value'),sub(timer(),v('async epoch timer')))),
 ]);
 const effect='async new awaitable %s %s %s %s';
 g.body(g.define(effect,['kind','data','value','type']),[
   g.add('InstCls',s('@async.awaitable')),g.add('Async await id',g.len('InstCls')),
   g.add('Async await kind',a('kind')),g.add('Async await data',a('data')),g.add('Async await value',a('value')),g.add('Async await type',a('type')),
   ...result(g.len('InstCls'),'O'),
 ]);
 const taskLists=['Async task generator','Async task state','Async task deadline','Async task parent','Async task group','Async task waiting','Async task wait mode','Async task remaining','Async task send value','Async task send type','Async task result','Async task result type'];
 const task='async enqueue coroutine %s %s %s';
 g.body(g.define(task,['coroutine','parent','group']),[
   g.call('substr %s %s %s',a('coroutine'),n(3),len(a('coroutine'))),
   g.branch(not(and(gt(v('ev'),n(0)),and(not(gt(v('ev'),g.len('GHFn'))),gt(itemnum('Async definition lines',sub(g.item('FnStart',g.item('GHFn',v('ev'))),n(1))),n(0))))),[fail('TypeError: expected coroutine'),stop()]),
   g.branch(or(eq(g.item('GHdead',v('ev')),n(1)),gt(itemnum('Async task generator',v('ev')),n(0))),[fail('RuntimeError: cannot reuse already awaited coroutine'),stop()]),
   g.add('Async task generator',v('ev')),g.add('Async task state',s('ready')),g.add('Async task deadline',timer()),
   g.add('Async task parent',a('parent')),g.add('Async task group',a('group')),g.add('Async task waiting',n(0)),g.add('Async task wait mode',s('')),
   g.add('Async task remaining',n(0)),g.add('Async task send value',s('')),g.add('Async task send type',s('Z')),
   g.add('Async task result',s('')),g.add('Async task result type',s('Z')),
 ]);
 const setTask=(list,x)=>repl(list,v('async current task'),x);
 const complete='async complete task %s';
 g.body(g.define(complete,['task']),[
   repl('Async task state',a('task'),s('done')),
   repl('Async task result',a('task'),g.item('GHRetV',g.item('Async task generator',a('task')))),
   repl('Async task result type',a('task'),g.item('GHRetT',g.item('Async task generator',a('task')))),
   g.set('async parent',g.item('Async task parent',a('task'))),
   g.branch(gt(v('async parent'),n(0)),[
     repl('Async task remaining',v('async parent'),sub(g.item('Async task remaining',v('async parent')),n(1))),
     g.branch(eq(g.item('Async task remaining',v('async parent')),n(0)),[
       g.branch(eq(g.item('Async task wait mode',v('async parent')),s('single')),[
         repl('Async task send value',v('async parent'),g.item('Async task result',a('task'))),
         repl('Async task send type',v('async parent'),g.item('Async task result type',a('task'))),
       ],[
         g.set('async result buffer',s('')),g.set('async child scan',n(1)),
         g.repeat(g.len('Async task generator'),[
           g.branch(eq(g.item('Async task group',v('async child scan')),g.item('Async task waiting',v('async parent'))),[
             g.call('lesc %s',g.item('Async task result',v('async child scan'))),
             g.set('async result buffer',join(v('async result buffer'),join(join(v('lsep'),g.item('Async task result type',v('async child scan'))),v('ev')))),
           ]),g.change('async child scan',1),
         ]),
         repl('Async task send value',v('async parent'),v('async result buffer')),repl('Async task send type',v('async parent'),s('L')),
       ]),
       repl('Async task deadline',v('async parent'),timer()),repl('Async task state',v('async parent'),s('ready')),
     ]),
   ]),
 ]);
 const awaitTask='async suspend task %s %s';
 g.body(g.define(awaitTask,['value','type']),[
   g.branch(eq(a('type'),s('G')),[
     g.change('async wait serial',1),setTask('Async task waiting',v('async wait serial')),setTask('Async task state',s('waiting')),
     setTask('Async task wait mode',s('single')),setTask('Async task remaining',n(1)),
     g.call(task,a('value'),v('async current task'),v('async wait serial')),stop(),
   ]),
   g.set('async await row',itemnum('Async await id',a('value'))),
   g.branch(not(and(eq(a('type'),s('O')),gt(v('async await row'),n(0)))),[fail('TypeError: object cannot be awaited'),stop()]),
   g.branch(eq(g.item('Async await kind',v('async await row')),s('sleep')),[
     setTask('Async task deadline',add(timer(),g.item('Async await data',v('async await row')))),
     setTask('Async task send value',g.item('Async await value',v('async await row'))),setTask('Async task send type',g.item('Async await type',v('async await row'))),
     stop(),
   ]),
   g.branch(eq(g.item('Async await kind',v('async await row')),s('gather')),[
     g.set('async arg tuple',g.item('Async await data',v('async await row'))),g.call('listlen %s',v('async arg tuple')),g.set('async arg count',v('ev')),
     g.branch(eq(v('async arg count'),n(0)),[setTask('Async task send value',s('')),setTask('Async task send type',s('L')),stop()]),
     g.change('async wait serial',1),setTask('Async task waiting',v('async wait serial')),setTask('Async task state',s('waiting')),
     setTask('Async task wait mode',s('gather')),setTask('Async task remaining',v('async arg count')),
     g.set('async child scan',n(1)),
     repeatUntil(or(gt(v('async child scan'),v('async arg count')),not(eq(v('error'),s('')))),[
       g.call('listitem %s %s',v('async arg tuple'),v('async child scan')),
       g.branch(eq(v('evtype'),s('G')),[g.call(task,v('ev'),v('async current task'),v('async wait serial'))],[fail('TypeError: gather expects coroutine objects')]),
       g.change('async child scan',1),
     ]),stop(),
   ]),
   fail('TypeError: invalid awaitable'),
 ]);
 const schedule='async event loop %s';
 const active=()=>and(eq(v('error'),s('')),and(eq(v('running'),n(1)),eq(v('stopreq'),n(0))));
 g.body(g.define(schedule,['root']),[
   ...taskLists.map(x=>g.clear(x)),g.set('async wait serial',n(0)),g.call(task,a('root'),n(0),n(0)),
   repeatUntil(or(eq(g.item('Async task state',n(1)),s('done')),not(active())),[
     g.set('async best task',n(0)),g.set('async best deadline',n(1e15)),g.set('async task scan',n(1)),
     g.repeat(g.len('Async task generator'),[
       g.branch(and(eq(g.item('Async task state',v('async task scan')),s('ready')),lt(g.item('Async task deadline',v('async task scan')),v('async best deadline'))),[
         g.set('async best task',v('async task scan')),g.set('async best deadline',g.item('Async task deadline',v('async task scan'))),
       ]),g.change('async task scan',1),
     ]),
     g.branch(eq(v('async best task'),n(0)),[fail('RuntimeError: async event loop has no runnable tasks'),stop()]),
     g.set('async current task',v('async best task')),
     g.branch(gt(v('async best deadline'),timer()),[g.block('control_wait',{DURATION:g.rep(sub(v('async best deadline'),timer()))})]),
     g.branch(not(active()),[stop()]),
     repl('GHSendV',g.item('Async task generator',v('async current task')),g.item('Async task send value',v('async current task'))),
     repl('GHSendT',g.item('Async task generator',v('async current task')),g.item('Async task send type',v('async current task'))),
     g.call('egSave764'),g.set('gcur',g.item('Async task generator',v('async current task'))),
     g.call('calluser %s %s %s',s(''),n(1),n(0)),g.call('egRestore764'),
     g.branch(eq(v('error'),s('')),[
       g.branch(eq(g.item('GHdead',g.item('Async task generator',v('async current task'))),n(1)),[
         g.call(complete,v('async current task')),
       ],[g.call(awaitTask,v('ev'),v('evtype'))]),
     ]),
   ]),
   g.branch(eq(v('error'),s('')),[
     g.set('ev',g.item('Async task result',n(1))),g.set('evtype',g.item('Async task result type',n(1))),g.set('evK',s('')),
   ]),
 ]);
 const asyncBuiltin='asyncio builtin %s %s %s';
 g.body(g.define(asyncBuiltin,['fn','lo','hi']),[
   g.call('ex232args %s %s',a('lo'),a('hi')),g.branch(not(eq(v('error'),s(''))),[stop()]),
   g.set('async arg tuple',v('ev')),g.call('listlen %s',v('async arg tuple')),g.set('async arg count',v('ev')),
   g.branch(eq(a('fn'),s('gather')),[g.call(effect,s('gather'),v('async arg tuple'),s(''),s('Z')),stop()]),
   g.branch(eq(a('fn'),s('run')),[
     g.branch(eq(v('async active'),n(1)),[fail('RuntimeError: asyncio.run() cannot be called from a running event loop'),stop()]),
     g.branch(not(eq(v('async arg count'),n(1))),[fail('TypeError: asyncio.run() expects one coroutine'),stop()]),
     g.call('listitem %s %s',v('async arg tuple'),n(1)),g.branch(not(eq(v('evtype'),s('G'))),[fail('TypeError: asyncio.run() expects a coroutine'),stop()]),
     g.set('async active',n(1)),g.call(schedule,v('ev')),g.set('async active',n(0)),stop(),
   ]),
   g.branch(eq(a('fn'),s('sleep')),[
     g.branch(or(lt(v('async arg count'),n(1)),gt(v('async arg count'),n(2))),[fail('TypeError: asyncio.sleep() expects delay and optional result'),stop()]),
     g.call('listitem %s %s',v('async arg tuple'),n(1)),
     g.branch(not(eq(v('evtype'),s('N'))),[fail('TypeError: sleep delay must be numeric'),stop()]),
     g.branch(lt(v('ev'),n(0)),[g.set('ev',n(0))]),push(v('ev')),
     g.branch(eq(v('async arg count'),n(2)),[g.call('listitem %s %s',v('async arg tuple'),n(2))],[...result(s(''),'Z')]),
     g.call(effect,s('sleep'),g.item('VStack',g.len('VStack')),v('ev'),v('evtype')),g.del('VStack',s('last')),stop(),
   ]),
   fail('AttributeError: unsupported asyncio operation'),
 ]);
 // The module alias table makes import asyncio as ... work too. Only a
 // complete call is consumed here, not an outer binary expression.
 after(g.proc('evalCtx828 %s %s %s'),[
   g.branch(and(eq(g.item('ModC',itemnum('ModS',tok(a('lo')))),s('asyncio')),and(eq(tok(add(a('lo'),n(1))),s('.')),and(eq(tok(add(a('lo'),n(3))),s('(')),eq(tok(a('hi')),s(')'))))),[
     g.call('callEnd830 %s %s',add(a('lo'),n(3)),a('hi')),
     g.branch(eq(v('scanEnd830'),a('hi')),[g.call(asyncBuiltin,tok(add(a('lo'),n(2))),add(a('lo'),n(4)),sub(a('hi'),n(1))),stop()]),
   ]),
 ]);
 // Resolve actual type values and tuples, rather than interpreting the
 // tokens in the second argument as literal class names.
 const className='runtime class name %s %s';
 g.body(g.define(className,['value','type']),[
   g.branch(eq(a('type'),s('C')),[...result(a('value'),'S'),stop()]),
   g.branch(and(eq(a('type'),s('S')),and(gt(len(a('value')),n(10)),eq(letter(n(1),a('value')),s('<')))),[
     g.call('substr %s %s %s',a('value'),n(1),n(8)),
     g.branch(eq(v('ev'),s("<class '")),[
       g.call('substr %s %s %s',a('value'),n(9),sub(len(a('value')),n(2))),g.set('evtype',s('S')),stop(),
     ]),
   ]),...result(s(''),'Z'),
 ]);
 variable('type check index');variable('type check length');variable('type check match');variable('type check tuple');
 const checkType='runtime type check %s %s %s %s %s';
 g.body(g.define(checkType,['object','object type','class','class type','subclass']),[
   g.branch(eq(a('class type'),s('T')),[
     g.call('listlen %s',a('class')),g.set('type check length',v('ev')),g.set('type check index',n(1)),
     repeatUntil(gt(v('type check index'),v('type check length')),[
       g.call('listitem %s %s',a('class'),v('type check index')),
       ...save(['type check index','type check length']),g.call(checkType,a('object'),a('object type'),v('ev'),v('evtype'),a('subclass')),
       ...restore(['type check index','type check length']),
       g.branch(or(not(eq(v('error'),s(''))),eq(v('ev'),n(1))),[stop()]),
       g.change('type check index',1),
     ]),...result(n(0),'B'),stop(),
   ]),
   g.call(className,a('class'),a('class type')),
   g.branch(eq(v('evtype'),s('Z')),[fail('TypeError: type check requires a type or tuple of types'),stop()]),
   g.branch(eq(a('subclass'),n(1)),[
     push(v('ev')),g.call(className,a('object'),a('object type')),
     g.branch(eq(v('evtype'),s('Z')),[g.del('VStack',s('last')),fail('TypeError: issubclass() arg 1 must be a class'),stop()]),
     g.set('p5a',v('ev')),...pop('p5b'),g.call('issub'),stop(),
   ]),
   g.set('p2n',v('ev')),g.set('p2v',a('object')),g.set('p2t',a('object type')),
   g.branch(and(eq(v('p2n'),s('type')),eq(a('object type'),s('C'))),[...result(n(1),'B'),stop()]),
   g.call('isname'),...result(v('p2r'),'B'),
 ]);
 const checkArgs='runtime type args %s %s';
 g.body(g.define(checkArgs,['args','subclass']),[
   g.call('listlen %s',a('args')),g.branch(not(eq(v('ev'),n(2))),[fail('TypeError: type check expects two arguments'),stop()]),
   g.call('listitem %s %s',a('args'),n(1)),push(v('ev')),push(v('evtype')),
   g.call('listitem %s %s',a('args'),n(2)),
   g.call(checkType,g.item('VStack',sub(g.len('VStack'),n(1))),g.item('VStack',g.len('VStack')),v('ev'),v('evtype'),a('subclass')),
   g.del('VStack',s('last')),g.del('VStack',s('last')),
 ]);
 after(g.proc('evalCtx828 %s %s %s'),[
   g.branch(and(or(eq(tok(a('lo')),s('issubclass')),eq(tok(a('lo')),s('isinstance'))),and(eq(tok(add(a('lo'),n(1))),s('(')),eq(tok(a('hi')),s(')')))),[
     g.call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),
     g.branch(eq(v('scanEnd830'),a('hi')),[
       g.branch(eq(tok(a('lo')),s('issubclass')),[push(n(1))],[push(n(0))]),g.call('ex232args %s %s',add(a('lo'),n(2)),sub(a('hi'),n(1))),
       g.branch(eq(v('error'),s('')),[g.call(checkArgs,v('ev'),g.item('VStack',g.len('VStack')))]),g.del('VStack',s('last')),stop(),
     ]),
   ]),
 ]);
 // type itself is a normal base class value for metaclass declarations.
 before('bcontro_pi5s4275v',[g.branch(eq(v('ev'),s('type')),[...result(s('type'),'C'),stop()])]);
 // Sets are finite iterable sources too. Without this branch, the old
 // eager fallback identifies generators by their serialized content and
 // mistakenly shares an exhausted iterator with subsequent evaluations.
 for(const id of ['bcontro_x7oyh186a','bcontro_1rxfxbbqx'])
   g.plug(id,'CONDITION',[2,or(eq(v('evtype'),s('E')),b[id].inputs.CONDITION[1])]);
 // Unpacking binds a new value, not a mutation of the previously bound
 // container. Keep the reference exported into an earlier tuple alive.
 const unpackAssign='bind unpacked value %s %s %s %s';
 g.body(g.define(unpackAssign,['name','value','type','ref']),[
   g.call('refFind826 %s %s',a('name'),g.len('FrGen')),
   g.branch(gt(v('rRow826'),n(0)),[g.del('RefKeys826',v('rRow826')),g.del('RefIds826',v('rRow826'))]),
   g.call('aliasDrop767 %s',a('name')),
   g.branch(and(gt(a('ref'),n(0)),or(eq(a('type'),s('L')),eq(a('type'),s('D')))),[g.call('bindRef827 %s %s',a('name'),a('ref'))]),
   g.call('assign %s %s %s',a('name'),a('value'),a('type')),
 ]);
 replace('bproced_ml8fvp6fp',[g.call(unpackAssign,v('un2seg'),v('ev'),v('evtype'),v('itemRef827'))]);
 replace('bproced_mlgedoubk',[g.call(unpackAssign,v('unseg'),v('unv'),v('unvt'),v('itemRef827'))]);
 replace('bproced_z15lf3wf',[g.call(unpackAssign,a('field'),a('value'),a('type'),v('itemRef827'))]);
 // Bound methods evaluate argument expressions in the caller's context
 // before binding the new receiver. In particular f(self) must not
 // receive f's receiver simply because it is a method.
 for(const x of ['Method receiver stack','Method call depth','Method call name'])resetList(x);
 const methodStart=(inst,method)=>[g.add('Method receiver stack',inst),g.add('Method call depth',add(v('cdepth'),n(1))),g.add('Method call name',method)];
 for(const [assignSelf,bindSelf,call] of [['bwr_pgqedrty5','bwr_pgspcv05w','bwr_pgubng1wt'],['bdatase_54cmvc5wk','bproced_54erlx36f','bproced_54hwjqv33']]){
   replace(assignSelf,methodStart(a('inst'),v('cfull')));replace(bindSelf,[]);
   after(call,['Method receiver stack','Method call depth','Method call name'].map(x=>g.del(x,s('last'))));
 }
 after('bdatare_s26pff09s',[
   g.branch(and(eq(g.item('Method call depth',g.len('Method call depth')),v('cdepth')),eq(g.item('Method call name',g.len('Method call name')),a('fn'))),[
     g.set('self',g.item('Method receiver stack',g.len('Method receiver stack'))),g.call('assign %s %s %s',s('self'),v('self'),s('O')),
   ]),
 ]);
 // Generic native call bridge for descriptors and class hooks. Arguments
 // are values, not reconstructed Python source; the ordinary binder
 // still handles actual positional/keyword arguments.
 const invoke2='invoke two values %s %s %s %s %s %s';
 g.body(g.define(invoke2,['object','method','first','first type','second','second type']),[
   g.call('egSave764'),
   g.call('assign %s %s %s',s('@r4arg1'),a('first'),a('first type')),
   g.call('assign %s %s %s',s('@r4arg2'),a('second'),a('second type')),
   g.add('Tok',s('@r4arg1')),g.add('Kind',s('I')),g.add('Tok',s(',')),g.add('Kind',s('O')),g.add('Tok',s('@r4arg2')),g.add('Kind',s('I')),g.set('count',n(3)),
   g.call('callmeth %s %s %s %s',a('object'),a('method'),n(1),n(3)),
   ...save(['ev','evtype','evK']),g.call('egDrop764 %s',s('@r4arg2')),g.call('egDrop764 %s',s('@r4arg1')),
   g.call('egRestore764'),...restore(['ev','evtype','evK']),
 ]);
 const callFnId='invoke function value %s %s %s';
 g.body(g.define(callFnId,['id','lo','hi']),[
   g.call('assign %s %s %s',s('@r4function'),a('id'),s('F')),
   g.call('calluser %s %s %s',s('@r4function'),a('lo'),a('hi')),
   ...save(['ev','evtype','evK']),g.call('egDrop764 %s',s('@r4function')),...restore(['ev','evtype','evK']),
 ]);
 // A function stored on an instance is not automatically a bound method.
 after(g.proc('callmeth %s %s %s %s'),[
   g.call('attrfind %s %s',a('inst'),a('meth')),
   g.branch(and(gt(v('ev'),n(0)),eq(g.item('IAttrType',v('ev')),s('F'))),[
     g.call(callFnId,g.item('IAttrVal',v('ev')),a('lo'),a('hi')),stop(),
   ]),
 ]);
 // One live mutable namespace per instance, created lazily. The stable
 // RefData identity also serves aliases to obj.__dict__.
 for(const x of ['Instance namespace ids','Instance namespace refs'])resetList(x);
 for(const x of ['namespace scan','namespace record','namespace row','namespace value','namespace kind','namespace encoded key','namespace ref','namespace found','descriptor id','descriptor handled','descriptor class scan','descriptor class end'])variable(x);
 const nsRow=obj=>itemnum('Instance namespace ids',obj);
 const nsRef=obj=>g.item('Instance namespace refs',nsRow(obj));
 const nsData=obj=>g.item('RefData826',nsRef(obj));
 const ns='instance namespace %s';
 g.body(g.define(ns,['object']),[
   g.branch(eq(nsRow(a('object')),n(0)),[
     g.set('namespace record',s('')),g.set('namespace scan',n(1)),
     g.repeat(g.len('IAttrId'),[
       g.branch(eq(g.item('IAttrId',v('namespace scan')),a('object')),[
         g.call('lesc %s',g.item('IAttrName',v('namespace scan'))),
         g.set('namespace record',join(v('namespace record'),join(join(v('lsep'),s('S')),v('ev')))),
         g.set('namespace kind',g.item('IAttrType',v('namespace scan'))),g.set('namespace value',g.item('IAttrVal',v('namespace scan'))),
         g.branch(or(eq(v('namespace kind'),s('L')),eq(v('namespace kind'),s('D'))),[
           g.call('attrRef827 %s %s',v('namespace scan'),v('namespace value')),g.set('namespace value',v('valueRef827')),
           g.branch(eq(v('namespace kind'),s('D')),[g.set('namespace kind',s('&'))],[g.set('namespace kind',s('!'))]),
         ]),
         g.call('lesc %s',v('namespace value')),g.set('namespace record',join(v('namespace record'),join(join(v('lsep'),v('namespace kind')),v('ev')))),
       ]),g.change('namespace scan',1),
     ]),
     g.add('RefData826',v('namespace record')),g.add('Instance namespace ids',a('object')),g.add('Instance namespace refs',g.len('RefData826')),
   ]),
   ...result(nsData(a('object')),'D'),g.set('valueRef827',nsRef(a('object'))),
 ]);
 const nsSet='instance namespace write %s %s %s %s';
 // Dictionary replacement must preserve the reference identity of every
 // unchanged nested container, rather than serializing its current value.
 after('bdatase_i5h846uzg',[
   g.branch(gt(v('itemRef827'),n(0)),[
     g.set('p11v',v('itemRef827')),
     g.branch(eq(v('p11t'),s('D')),[g.set('p11t',s('&'))],[g.set('p11t',s('!'))]),
   ]),
 ]);
 // A dictionary's setdefault() returns the actual stored child. A
 // following subscription assignment must commit to that child reference,
 // not attempt to assign to the method-call expression itself.
 // Evaluating a receiver can recursively write its parent (for example,
 // the insertion performed by setdefault). Preserve the outer path's
 // RHS and token bounds across that nested evaluation, or the parent
 // dictionary would accidentally be stored inside its own child.
 variable('path index type');
 const pathRegisters=['w7v','w7t','w7lo','w7hi','w7br','w7d','w7i','w7nm','w7nmK','w7pc','w7rn','w7nv','w7nt','w9pi','path index type'];
 before('bproced_huy2kttw9',[g.set('path index type',v('evtype'))]);
 for(const id of ['bproced_hutz9sp1d','bproced_hv0a8mymf','bproced_hw2ph52r1']){
   before(id,save(pathRegisters));after(id,[...restore(pathRegisters),...(id==='bproced_hv0a8mymf'?[
     ...save(['ev','evtype','evK','valueRef827','itemRef827']),
     g.call('assign %s %s %s',s('__pi'),v('w9pi'),v('path index type')),
     ...restore(['ev','evtype','evK','valueRef827','itemRef827']),
   ]:[])]);
 }
 after('bcontro_3a8fxjt8',[
   g.branch(and(and(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))),eq(tok(sub(v('w7br'),n(1))),s(')'))),gt(v('valueRef827'),n(0))),[
     g.call('zddot %s %s',v('w7lo'),sub(v('w7br'),n(1))),
     g.branch(and(gt(v('zdFound'),n(0)),eq(tok(add(v('zdFound'),n(1))),s('setdefault'))),[g.set('path receiver ref',v('valueRef827'))]),
   ]),
 ]);
 g.body(g.define(nsSet,['object','name','type','value']),[
   g.branch(gt(nsRow(a('object')),n(0)),[
     ...save(['ev','evtype','evK','cX','ck','valueRef827']),
     g.call('dsetv %s %s %s %s %s',nsData(a('object')),a('name'),s('S'),a('type'),a('value')),
     repl('RefData826',nsRef(a('object')),v('ev')),
     ...restore(['ev','evtype','evK','cX','ck','valueRef827']),
   ]),
 ]);
 const nsGet='instance namespace lookup %s %s';
 g.body(g.define(nsGet,['object','name']),[
   g.set('namespace found',n(0)),
   g.branch(gt(nsRow(a('object')),n(0)),[
     g.call('dictfind756 %s %s',nsData(a('object')),a('name')),
     g.branch(gt(v('z756match'),n(0)),[
       g.call('listitem %s %s',nsData(a('object')),add(v('z756match'),n(1))),
       g.set('valueRef827',v('itemRef827')),g.set('namespace found',n(1)),
     ]),
   ]),
 ]);
 const descFind='descriptor find %s %s %s';
 // Resolve inherited attributes in the existing C3 MRO. Class attributes
 // created by a metaclass may not have existed during the original copy.
 for(const x of ['descriptor mro','descriptor mro index','descriptor mro owner'])variable(x);
 const classAttr='class lookup mro %s %s';
 g.body(g.define(classAttr,['owner','name']),[
   g.call('attrfind %s %s',a('owner'),a('name')),
   g.branch(gt(v('ev'),n(0)),[stop()]),
   g.set('descriptor mro',g.item('ClsMro',itemnum('ClsName',a('owner')))),
   g.set('descriptor mro index',n(1)),g.set('descriptor mro owner',s('')),
   repeatUntil(gt(v('descriptor mro index'),add(len(v('descriptor mro')),n(1))),[
     g.branch(or(gt(v('descriptor mro index'),len(v('descriptor mro'))),eq(letter(v('descriptor mro index'),v('descriptor mro')),s(','))),[
       g.branch(and(not(eq(v('descriptor mro owner'),s(''))),not(eq(v('descriptor mro owner'),a('owner')))),[
         g.call('attrfind %s %s',v('descriptor mro owner'),a('name')),g.branch(gt(v('ev'),n(0)),[stop()]),
       ]),g.set('descriptor mro owner',s('')),
     ],[g.set('descriptor mro owner',join(v('descriptor mro owner'),letter(v('descriptor mro index'),v('descriptor mro'))))]),
     g.change('descriptor mro index',1),
   ]),g.set('ev',n(0)),
 ]);
 // hasattr() on a class must also check its attributes, not just methods.
 after('bcontro_rogrdrjiy',[
   g.branch(eq(v('p19a'),n(0)),[
     g.call(classAttr,v('p19b'),v('ev')),g.branch(gt(v('ev'),n(0)),[g.set('p19a',n(1))]),
   ]),
 ]);
 g.body(g.define(descFind,['owner','name','method']),[
   g.set('descriptor id',n(0)),g.call(classAttr,a('owner'),a('name')),
   g.branch(and(gt(v('ev'),n(0)),eq(g.item('IAttrType',v('ev')),s('O'))),[
     g.set('descriptor id',g.item('IAttrVal',v('ev'))),
     g.call('nameHas776FnName %s',join(g.item('InstCls',v('descriptor id')),join(s('.'),a('method')))),
     g.branch(not(eq(v('cs776found'),n(1))),[g.set('descriptor id',n(0))]),
   ]),
 ]);
 // Data descriptors have precedence over instance attributes.
 const descRead='descriptor get %s %s %s';
 g.body(g.define(descRead,['object','type','name']),[
   g.set('descriptor handled',n(0)),
   g.branch(eq(a('type'),s('O')),[
     g.branch(eq(a('name'),s('__dict__')),[g.call(ns,a('object')),g.set('descriptor handled',n(1)),stop()]),
     g.branch(eq(a('name'),s('__class__')),[...result(g.item('InstCls',a('object')),'C'),g.set('descriptor handled',n(1)),stop()]),
     g.call(descFind,g.item('InstCls',a('object')),a('name'),s('__get__')),
     g.branch(gt(v('descriptor id'),n(0)),[
       g.call('nameHas776FnName %s',join(g.item('InstCls',v('descriptor id')),s('.__set__'))),
       g.branch(eq(v('cs776found'),n(1)),[
         g.call(invoke2,v('descriptor id'),s('__get__'),a('object'),s('O'),g.item('InstCls',a('object')),s('C')),
         g.set('descriptor handled',n(1)),stop(),
       ]),
       g.call('attrfind %s %s',a('object'),a('name')),
       g.branch(eq(v('ev'),n(0)),[
         g.call(nsGet,a('object'),a('name')),g.branch(eq(v('namespace found'),n(1)),[g.set('descriptor handled',n(1)),stop()]),
         g.call(invoke2,v('descriptor id'),s('__get__'),a('object'),s('O'),g.item('InstCls',a('object')),s('C')),
         g.set('descriptor handled',n(1)),stop(),
       ]),
     ]),
     g.call(nsGet,a('object'),a('name')),
     g.branch(eq(v('namespace found'),n(1)),[g.set('descriptor handled',n(1)),stop()]),
   ]),
   g.branch(eq(a('type'),s('C')),[
     g.branch(eq(a('name'),s('__name__')),[...result(a('object'),'S'),g.set('descriptor handled',n(1)),stop()]),
     g.call(descFind,a('object'),a('name'),s('__get__')),
     g.branch(gt(v('descriptor id'),n(0)),[
       g.call(invoke2,v('descriptor id'),s('__get__'),s(''),s('Z'),a('object'),s('C')),
       g.set('descriptor handled',n(1)),stop(),
     ]),
   ]),
 ]);
 const descSet='descriptor put %s %s %s %s';
 g.body(g.define(descSet,['object','name','type','value']),[
   g.set('descriptor handled',n(0)),
   g.branch(not(eq(g.item('InstCls',a('object')),s(''))),[
     ...save(['ev','evtype','evK','cX','ck','valueRef827']),
     g.call(descFind,g.item('InstCls',a('object')),a('name'),s('__set__')),
     ...restore(['ev','evtype','evK','cX','ck','valueRef827']),
     g.branch(gt(v('descriptor id'),n(0)),[
       g.call(invoke2,v('descriptor id'),s('__set__'),a('object'),s('O'),a('value'),a('type')),
       g.set('descriptor handled',n(1)),stop(),
     ]),
   ]),
 ]);
 // Class objects reached through a variable are valid attribute targets.
 g.plug('bcontro_502uxu6xi','CONDITION',[2,or(b['bcontro_502uxu6xi'].inputs.CONDITION[1],and(gt(v('found'),n(0)),eq(g.item('Types',v('found')),s('C'))))]);
 // Dot and chained-dot expressions, including class-valued aliases.
 const handledRead=(object,type,name)=>[
   g.call(descRead,object,s(type),name),
   g.branch(eq(v('descriptor handled'),n(1)),[g.change('fnlimit',-1),stop()]),
 ];
 before('bdatase_52uerj1jm',handledRead(v('iid'),'O',tok(add(a('lo'),n(2)))));
 before('bdatase_79mg3hq83',handledRead(v('iid'),'C',tok(add(a('lo'),n(2)))));
 before('bdatase_7nxepv0bk',handledRead(v('atid'),'O',v('atnm')));
 // A C-typed value may be reached through another expression or variable.
 const classRead='class value attribute %s %s';
 g.body(g.define(classRead,['class','name']),[
   g.call(descRead,a('class'),s('C'),a('name')),g.branch(eq(v('descriptor handled'),n(1)),[stop()]),
   g.call(classAttr,a('class'),a('name')),
   g.branch(gt(v('ev'),n(0)),[
     g.set('namespace row',v('ev')),g.set('evtype',g.item('IAttrType',v('namespace row'))),g.set('ev',g.item('IAttrVal',v('namespace row'))),g.set('evK',s('')),
     g.branch(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))),[g.call('attrRef827 %s %s',v('namespace row'),v('ev'))]),stop(),
   ]),fail('AttributeError: class attribute not found'),
 ]);
 before('bcontro_53oxmze6j',[g.branch(eq(v('evtype'),s('C')),[g.call(classRead,v('ev'),tok(add(a('lo'),n(2)))),g.change('fnlimit',-1),stop()])]);
 before('bcontro_7p7sxb0ao',[g.branch(eq(v('evtype'),s('C')),[g.call(classRead,v('ev'),v('atnm')),g.change('fnlimit',-1),stop()])]);
 // Built-in type values are represented by the existing class string
 // encoding; expose their standard __name__ without treating arbitrary
 // strings as class objects.
 const builtinClassName=name=>[g.branch(and(eq(name,s('__name__')),eq(v('evtype'),s('S'))),[
   ...save(['ev','evtype','evK']),g.call(className,v('ev'),v('evtype')),
   g.branch(eq(v('evtype'),s('S')),[g.del('VStack',s('last')),g.del('VStack',s('last')),g.del('VStack',s('last')),g.change('fnlimit',-1),stop()]),
   ...restore(['ev','evtype','evK']),
 ])];
 before('bcontro_53oxmze6j',builtinClassName(tok(add(a('lo'),n(2)))));
 before('bcontro_7p7sxb0ao',builtinClassName(v('atnm')));
 // getattr / setattr follow the same descriptor and namespace protocol.
 before('bdatase_hvc9hma6',[g.branch(or(eq(v('da781type'),s('O')),eq(v('da781type'),s('C'))),[
   g.call(descRead,v('da781obj'),v('da781type'),v('da781name')),
   g.branch(eq(v('descriptor handled'),n(1)),[stop()]),
 ])]);
 after(g.proc('aset %s %s %s %s'),[
   g.branch(and(not(eq(g.item('InstCls',a('iid')),s(''))),eq(a('nm'),s('__dict__'))),[
     g.branch(not(eq(a('vt'),s('D'))),[fail('TypeError: __dict__ must be a dictionary'),stop()]),
     g.call(ns,a('iid')),repl('RefData826',nsRef(a('iid')),a('vv')),stop(),
   ]),
   g.branch(and(eq(v('p8mut'),n(0)),not(eq(g.item('InstCls',a('iid')),s('')))),[
     g.call(descSet,a('iid'),a('nm'),a('vt'),a('vv')),
     g.branch(eq(v('descriptor handled'),n(1)),[stop()]),
   ]),
 ]);
 after('bcontro_vjg483anw',[g.call(nsSet,a('iid'),a('nm'),a('vt'),a('vv'))]);
 after('bdatase_1drkzw1m3',[
   g.call(descSet,v('iid'),tok(n(3)),v('cax2'),v('cax')),
   g.branch(eq(v('descriptor handled'),n(1)),[g.set('prop827',n(1))]),
 ]);
 g.plug('bcontro_1e5vkgb2n','CONDITION',[2,and(eq(v('prop827'),n(0)),b['bcontro_1e5vkgb2n'].inputs.CONDITION[1])]);
 after('bcontro_1e7qij2i2',[g.branch(eq(v('prop827'),n(0)),[g.call(nsSet,v('iid'),tok(n(3)),v('cax2'),v('cax'))])]);
 // __set_name__ runs once for each descriptor declared by this class.
 const setNames='descriptor bind class names %s %s';
 g.body(g.define(setNames,['class','first']),[
   g.set('descriptor class scan',a('first')),g.set('descriptor class end',g.len('IAttrId')),
   repeatUntil(or(gt(v('descriptor class scan'),v('descriptor class end')),not(eq(v('error'),s('')))),[
     g.branch(and(eq(g.item('IAttrId',v('descriptor class scan')),a('class')),eq(g.item('IAttrType',v('descriptor class scan')),s('O'))),[
       g.call('nameHas776FnName %s',join(g.item('InstCls',g.item('IAttrVal',v('descriptor class scan'))),s('.__set_name__'))),
       g.branch(eq(v('cs776found'),n(1)),[
         ...save(['descriptor class scan','descriptor class end']),
         g.call(invoke2,g.item('IAttrVal',v('descriptor class scan')),s('__set_name__'),a('class'),s('C'),g.item('IAttrName',v('descriptor class scan')),s('S')),
         ...restore(['descriptor class scan','descriptor class end']),
       ]),
     ]),g.change('descriptor class scan',1),
   ]),
 ]);
 // f-string's scanner formerly reused fi (the active function row).
 // This can change the function kind at the return/yield boundary.
 before('bproced_8dxm9dzw',save(['fi','fj']));
 after('bproced_8dxm9dzw',restore(['fi','fj']));
 // Class creation with a custom metaclass: preserve the actual class
 // namespace (function objects and values), call the metaclass's
 // __new__, and install the returned namespace using type.__new__.
 for(const x of ['Class metaclass key','Class metaclass value','Dynamic method key','Dynamic method function','Raw method ids','Meta building class','Meta building type'])resetList(x);
 for(const x of ['meta header name','meta header scan','meta header value','meta header remove','meta namespace','meta namespace index','meta namespace end','meta namespace key','meta namespace value','meta namespace type','meta method row','meta attr start','meta fn start','meta base data','meta base scan','meta base name','meta build name','meta build class','meta build index','meta build end','meta build key','meta build value','meta build type','meta invoke scan','meta invoke offset','meta raw function','meta receiver id','meta dynamic row'])variable(x);
 const metaFor=x=>g.item('Class metaclass value',itemnum('Class metaclass key',x));
 const methodKey=(owner,name)=>join(owner,join(s('.'),name));
 const dynRow=(owner,name)=>itemnum('Dynamic method key',methodKey(owner,name));
 const dynFn=(owner,name)=>g.item('Dynamic method function',dynRow(owner,name));
 // Extract a trailing metaclass=... keyword from a class header before
 // the existing base-MRO logic sees its positional base list.
 const headerMeta='class header metaclass %s';
 g.body(g.define(headerMeta,['class']),[
   g.set('meta header value',s('')),g.set('meta header scan',n(4)),
   g.branch(eq(tok(n(3)),s('(')),[
     repeatUntil(gt(v('meta header scan'),sub(v('count'),n(2))),[
       g.branch(and(eq(tok(v('meta header scan')),s('metaclass')),eq(tok(add(v('meta header scan'),n(1))),s('='))),[
         g.branch(not(and(eq(kind(add(v('meta header scan'),n(2))),s('I')),eq(add(v('meta header scan'),n(2)),sub(v('count'),n(2))))),[fail('NotImplementedError: unsupported class metaclass expression'),stop()]),
         g.set('meta header value',tok(add(v('meta header scan'),n(2)))),
         g.branch(eq(v('meta header scan'),n(4)),[
           g.repeat(n(5),[g.del('Tok',n(3)),g.del('Kind',n(3))]),
         ],[
           g.set('meta header remove',sub(v('meta header scan'),n(1))),
           g.repeat(n(4),[g.del('Tok',v('meta header remove')),g.del('Kind',v('meta header remove'))]),
         ]),
         g.set('count',g.len('Tok')),g.set('meta header scan',v('count')),
       ]),g.change('meta header scan',1),
     ]),
     g.branch(and(eq(v('meta header value'),s('')),eq(tok(n(3)),s('('))),[g.set('meta header value',metaFor(tok(n(4))))]),
   ]),
   g.branch(and(not(eq(v('meta header value'),s(''))),not(eq(v('meta header value'),s('type')))),[
     g.call('nameHas776ClsName %s',v('meta header value')),
     g.branch(not(eq(v('cs776found'),n(1))),[fail('NameError: metaclass is not defined'),stop()]),
     g.add('Class metaclass key',a('class')),g.add('Class metaclass value',v('meta header value')),
   ]),
 ]);
 after('bdatase_j1vm1ofr5',[g.call(headerMeta,v('ccls'))]);
 g.plug('bcontro_8pmo0u2pw','CONDITION',[2,and(not(eq(v('cpar'),s('type'))),b['bcontro_8pmo0u2pw'].inputs.CONDITION[1])]);
 // Only direct suite definitions belong to the class (not nested
 // functions in a method body). Preserve explicit self on ordinary
 // functions supplied to a custom metaclass.
 // The direct suite indentation may be two spaces, eight spaces for a
 // nested class, etc. Start at the first non-comment suite line rather
 // than assuming the class is at module scope with four-space indentation.
 variable('class suite row');variable('class suite indent');
 const suiteIndent='class suite indentation %s';
 g.body(g.define(suiteIndent,['header']),[
   g.set('class suite row',add(a('header'),n(1))),
   repeatUntil(or(gt(v('class suite row'),g.len('Indents')),not(lt(g.item('Indents',v('class suite row')),n(0)))),[g.change('class suite row',1)]),
   g.set('class suite indent',g.item('Indents',v('class suite row'))),
 ]);
 for(const id of ['bcontro_4yjrt6ufp','bcontro_78pcn6h2v'])before(id,[g.call(suiteIndent,v('pc'))]);
 const directSuite=()=>eq(g.item('Indents',v('ck')),v('class suite indent'));
 g.plug('bcontro_4yjrt6ufp','CONDITION',[2,and(eq(tok(n(1)),s('def')),directSuite())]);
 const classAssignment=()=>and(and(not(eq(tok(n(1)),s('def'))),eq(kind(n(1)),s('I'))),and(eq(tok(n(2)),s('=')),not(eq(tok(n(4)),s('=')))));
 g.plug('bcontro_78pcn6h2v','CONDITION',[2,and(directSuite(),classAssignment())]);
 const rawEligible=()=>and(not(eq(metaFor(v('curcls')),s(''))),and(not(eq(v('dec827'),s('class'))),and(not(eq(v('dec827'),s('static'))),and(not(eq(v('dec827'),s('get'))),not(eq(v('dec827'),s('set')))))));
 g.plug('bcontro_4xm35cd12','CONDITION',[2,and(not(rawEligible()),b['bcontro_4xm35cd12'].inputs.CONDITION[1])]);
 after('bdataad_112skb9se',[g.branch(rawEligible(),[g.add('Raw method ids',g.len('FnName'))])]);
 // Invoke a raw method with the instance as the first argument while
 // preserving original expression tokens and keyword/star arguments.
 const rawCall='invoke explicit instance %s %s %s %s';
 g.body(g.define(rawCall,['function','instance','lo','hi']),[
   g.call('egSave764'),push(v('self')),g.set('self',a('instance')),
   g.call('assign %s %s %s',s('@r4self'),a('instance'),s('O')),
   g.add('Tok',s('@r4self')),g.add('Kind',s('I')),
   g.branch(not(gt(a('lo'),a('hi'))),[
     g.add('Tok',s(',')),g.add('Kind',s('O')),
     g.set('meta invoke offset',sub(g.len('EG764Tok'),g.item('EG764Len',g.len('EG764Len')))),g.set('meta invoke scan',a('lo')),
     repeatUntil(gt(v('meta invoke scan'),a('hi')),[
       g.add('Tok',g.item('EG764Tok',add(v('meta invoke offset'),v('meta invoke scan')))),
       g.add('Kind',g.item('EG764Kind',add(v('meta invoke offset'),v('meta invoke scan')))),g.change('meta invoke scan',1),
     ]),
   ]),
   g.set('count',g.len('Tok')),g.call(callFnId,a('function'),n(1),g.len('Tok')),
   ...save(['ev','evtype','evK']),g.call('egDrop764 %s',s('@r4self')),g.call('egRestore764'),...restore(['self','ev','evtype','evK']),
   g.branch(gt(v('self'),n(0)),[...save(['ev','evtype','evK']),g.call('assign %s %s %s',s('self'),v('self'),s('O')),...restore(['ev','evtype','evK'])]),
 ]);
 for(const id of ['bwr_phbwl08oc','bdatase_54quqou6c'])after(id,[
   g.branch(gt(v('self'),n(0)),[...save(['ev','evtype','evK']),g.call('assign %s %s %s',s('self'),v('self'),s('O')),...restore(['ev','evtype','evK'])]),
 ]);
 after(g.proc('callmeth %s %s %s %s'),[
   g.branch(gt(dynRow(g.item('InstCls',a('inst')),a('meth')),n(0)),[
     g.call(rawCall,dynFn(g.item('InstCls',a('inst')),a('meth')),a('inst'),a('lo'),a('hi')),stop(),
   ]),
 ]);
 const dynamicCtor='construct dynamic class %s %s %s';
 g.body(g.define(dynamicCtor,['class','lo','hi']),[
   g.add('InstCls',a('class')),push(g.len('InstCls')),
   g.call(rawCall,dynFn(a('class'),s('__init__')),g.len('InstCls'),a('lo'),a('hi')),
   g.set('ev',g.item('VStack',g.len('VStack'))),g.del('VStack',s('last')),g.set('evtype',s('O')),g.set('evK',s('')),
 ]);
 after(g.proc('dispatch callable %s %s %s %s'),[
   g.branch(gt(dynRow(a('fn'),s('__init__')),n(0)),[g.call(dynamicCtor,a('fn'),a('lo'),a('hi')),stop()]),
 ]);
 after(g.proc('nameHas776FnName %s'),[
   g.branch(gt(itemnum('Dynamic method key',a('key')),n(0)),[g.set('cs776found',n(1)),stop()]),
 ]);
 // Build and install a class namespace. The dictionary is the actual
 // object seen and mutated by user metaclass code, including closures
 // returned as function objects. It is not a pattern-based emulation.
 const installMethod='install dynamic method %s %s %s';
 g.body(g.define(installMethod,['owner','name','function']),[
   g.branch(gt(dynRow(a('owner'),a('name')),n(0)),[repl('Dynamic method function',dynRow(a('owner'),a('name')),a('function'))],[
     g.add('Dynamic method key',methodKey(a('owner'),a('name'))),g.add('Dynamic method function',a('function')),
   ]),
 ]);
 const typeNew='install class namespace %s %s';
 g.body(g.define(typeNew,['class','namespace']),[
   g.call('listlen %s',a('namespace')),g.set('meta build end',v('ev')),g.set('meta build index',n(1)),
   repeatUntil(or(gt(v('meta build index'),v('meta build end')),not(eq(v('error'),s('')))),[
     g.call('listitem %s %s',a('namespace'),v('meta build index')),g.set('meta build key',v('ev')),
     g.call('listitem %s %s',a('namespace'),add(v('meta build index'),n(1))),g.set('meta build value',v('ev')),g.set('meta build type',v('evtype')),
     g.branch(eq(v('meta build type'),s('F')),[
       // Existing static/class method registrations retain their native
       // binding mode. Other functions use explicit receiver binding.
       g.branch(or(gt(itemnum('Raw method ids',v('meta build value')),n(0)),eq(itemnum('ClassStart827',g.item('FnStart',v('meta build value'))),n(0))),[
         g.call(installMethod,a('class'),v('meta build key'),v('meta build value')),
       ]),
     ]),
     g.call('aset %s %s %s %s',a('class'),v('meta build key'),v('meta build type'),v('meta build value')),
     g.change('meta build index',2),
   ]),
   ...result(a('class'),'C'),
 ]);
 const typeNewArgs='type new arguments %s';
 g.body(g.define(typeNewArgs,['args']),[
   g.call('listlen %s',a('args')),g.branch(not(eq(v('ev'),n(4))),[fail('TypeError: type.__new__ expects metaclass, name, bases, namespace'),stop()]),
   g.call('listitem %s %s',a('args'),n(2)),push(v('ev')),
   g.call('listitem %s %s',a('args'),n(4)),g.branch(not(eq(v('evtype'),s('D'))),[g.del('VStack',s('last')),fail('TypeError: class namespace must be dict'),stop()]),
   g.call(typeNew,g.item('VStack',g.len('VStack')),v('ev')),g.del('VStack',s('last')),
 ]);
 after(g.proc('evalCtx828 %s %s %s'),[
   g.branch(and(gt(g.len('Meta building class'),n(0)),and(eq(tok(a('lo')),s('super')),and(eq(tok(add(a('lo'),n(4))),s('__new__')),eq(tok(add(a('lo'),n(5))),s('('))))),[
     g.call('callEnd830 %s %s',add(a('lo'),n(5)),a('hi')),
     g.branch(eq(v('scanEnd830'),a('hi')),[g.call('ex232args %s %s',add(a('lo'),n(6)),sub(a('hi'),n(1))),g.branch(eq(v('error'),s('')),[g.call(typeNewArgs,v('ev'))]),stop()]),
   ]),
 ]);
 const metaInvoke='invoke metaclass new %s %s %s %s';
 g.body(g.define(metaInvoke,['meta','class','bases','namespace']),[
   g.call('egSave764'),g.add('Meta building class',a('class')),g.add('Meta building type',a('meta')),
   ...[['@r4meta',a('meta'),'C'],['@r4name',a('class'),'S'],['@r4bases',a('bases'),'T'],['@r4namespace',a('namespace'),'D']].flatMap(([name,value,type],i)=>[
     ...(i?[g.add('Tok',s(',')),g.add('Kind',s('O'))]:[]),g.call('assign %s %s %s',s(name),value,s(type)),g.add('Tok',s(name)),g.add('Kind',s('I')),
   ]),
   g.set('count',n(7)),g.call('calluser %s %s %s',methodKey(a('meta'),s('__new__')),n(1),n(7)),
   ...save(['ev','evtype','evK']),...['@r4namespace','@r4bases','@r4name','@r4meta'].map(x=>g.call('egDrop764 %s',s(x))),
   g.del('Meta building class',s('last')),g.del('Meta building type',s('last')),g.call('egRestore764'),...restore(['ev','evtype','evK']),
 ]);
 const addNamespace='class namespace entry %s %s %s';
 g.body(g.define(addNamespace,['key','type','value']),[
   g.call('lesc %s',a('key')),g.set('meta namespace',join(v('meta namespace'),join(join(v('lsep'),s('S')),v('ev')))),
   g.call('lesc %s',a('value')),g.set('meta namespace',join(v('meta namespace'),join(join(v('lsep'),a('type')),v('ev')))),
 ]);
 const metaFinalize='finalize metaclass %s %s %s';
 g.body(g.define(metaFinalize,['class','attr first','fn first']),[
   g.branch(eq(metaFor(a('class')),s('')),[stop()]),
   // Inherit explicit-receiver method mappings before installing
   // this class's own namespace. MRO copies ordinary methods elsewhere.
   g.set('meta base scan',n(1)),g.set('meta base name',g.item('ClsPar',itemnum('ClsName',a('class')))),
   g.branch(not(eq(v('meta base name'),s(''))),[
     g.call('nameHas776ClsName %s',v('meta base name')),
     g.branch(eq(v('cs776found'),n(1)),[
       g.set('meta namespace end',g.len('Dynamic method key')),g.set('meta namespace index',n(1)),
       g.repeat(v('meta namespace end'),[
         g.call('substr %s %s %s',g.item('Dynamic method key',v('meta namespace index')),n(1),add(len(v('meta base name')),n(1))),
         g.branch(eq(v('ev'),join(v('meta base name'),s('.'))),[
           g.call('substr %s %s %s',g.item('Dynamic method key',v('meta namespace index')),add(len(v('meta base name')),n(2)),len(g.item('Dynamic method key',v('meta namespace index')))),
           g.call(installMethod,a('class'),v('ev'),g.item('Dynamic method function',v('meta namespace index'))),
         ]),
         g.change('meta namespace index',1),
       ]),
     ]),
   ]),
   g.set('meta namespace',s('')),g.set('meta namespace index',a('attr first')),
   repeatUntil(gt(v('meta namespace index'),g.len('IAttrId')),[
     g.branch(eq(g.item('IAttrId',v('meta namespace index')),a('class')),[
       g.call(addNamespace,g.item('IAttrName',v('meta namespace index')),g.item('IAttrType',v('meta namespace index')),g.item('IAttrVal',v('meta namespace index'))),
     ]),g.change('meta namespace index',1),
   ]),
   g.set('meta namespace index',a('fn first')),
   repeatUntil(gt(v('meta namespace index'),g.len('FnName')),[
     g.call('substr %s %s %s',g.item('FnName',v('meta namespace index')),n(1),add(len(a('class')),n(1))),
     g.branch(eq(v('ev'),join(a('class'),s('.'))),[
       g.call('substr %s %s %s',g.item('FnName',v('meta namespace index')),add(len(a('class')),n(2)),len(g.item('FnName',v('meta namespace index')))),
       g.call(addNamespace,v('ev'),s('F'),v('meta namespace index')),
     ]),g.change('meta namespace index',1),
   ]),
   // Build bases as class objects. Existing class headers store the
   // comma-separated base names; parse without evaluating user code.
   g.set('meta base data',s('')),g.set('meta base name',s('')),g.set('meta base scan',n(1)),
   g.set('meta namespace key',g.item('ClsPar',itemnum('ClsName',a('class')))),
   repeatUntil(gt(v('meta base scan'),add(len(v('meta namespace key')),n(1))),[
     g.branch(or(eq(letter(v('meta base scan'),v('meta namespace key')),s(',')),gt(v('meta base scan'),len(v('meta namespace key')))),[
       g.branch(not(eq(v('meta base name'),s(''))),[g.set('meta base data',join(v('meta base data'),join(join(v('lsep'),s('C')),v('meta base name')))),g.set('meta base name',s(''))]),
     ],[g.set('meta base name',join(v('meta base name'),letter(v('meta base scan'),v('meta namespace key'))))]),
     g.change('meta base scan',1),
   ]),
   g.call(metaInvoke,metaFor(a('class')),a('class'),v('meta base data'),v('meta namespace')),
 ]);
 // Complete metaclass construction before __set_name__ or the next line.
 before('bproced_4ynhe3ibi',[
   ...save(['pc','dest','pending','ccls','cclsK','cax','ccsav','canm','ck']),
   g.call(metaFinalize,v('ccls'),add(g.item('ClsAt1',g.len('ClsAt1')),n(1)),add(g.item('ClsFn1',g.len('ClsFn1')),n(1))),
   ...restore(['pc','dest','pending','ccls','cclsK','cax','ccsav','canm','ck']),
   ...save(['pc','dest','pending','ccls','cclsK','cax','ccsav','canm','ck']),
   g.call(setNames,v('ccls'),add(g.item('ClsAt1',g.len('ClsAt1')),n(1))),
   ...restore(['pc','dest','pending','ccls','cclsK','cax','ccsav','canm','ck']),
 ]);
 // __name__ is the function's unqualified name, even when its registry
 // key contains the owning class.
 for(const id of ['bdatase_15t7b6rj45','bdatase_wc00sa1qx','bdatase_wcqcosv1h','bdatase_m5amc48q'])
   after(id,[g.branch(g.contains(v('ev'),s('.')),[g.call('zf729nm %s',v('ev'))])]);
 return {removed:sweep(g.t)};
}};
