'use strict';
const { Graph, sweep } = require('../graph.cjs');

module.exports = {id:'report-repairs-round14',apply(project){
  const g=new Graph(project,'report-repairs-round14'), b=g.b;
  const v=x=>g.v(x), a=x=>g.arg(x), n=x=>g.num(x), s=x=>g.text(x);
  const call=(name,...args)=>g.call(name,...args), set=(name,x)=>g.set(name,x);
  const eq=(x,y)=>g.op('equals',x,y), lt=(x,y)=>g.op('lt',x,y), gt=(x,y)=>g.op('gt',x,y);
  const add=(x,y)=>g.op('add',x,y), sub=(x,y)=>g.op('subtract',x,y);
  const and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
  const item=(name,i)=>g.item(name,i), last=name=>item(name,s('last'));
  const tok=i=>item('Tok',i), kind=i=>item('Kind',i);
  const branch=(cond,yes,no)=>g.branch(cond,yes,no);
  const stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]});
  const until=(cond,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,cond]});g.sub(id,body);return id};
  const reg=name=>{g.gen.addVar('Interpreter',name,0);return name};
  const list=name=>{g.gen.addList('Interpreter',name,[]);return name};
  const save=names=>names.map(x=>g.add('VStack',v(x)));
  const restore=names=>[...names].reverse().flatMap(x=>[set(x,last('VStack')),g.del('VStack',s('last'))]);
  const fail=x=>call('fail %s',x), ok=()=>eq(v('error'),s(''));
  const ev=(lo,hi)=>call('evalCtx828 %s %s %s',lo,hi,n(0));
  const leave=()=>[set('fnlimit',last('Expression depth entries')),g.del('Expression depth entries',s('last')),stop()];
  const precede=(id,seq)=>{const p=b[id].parent;if(b[p].next===id)g.body(p,[...seq,...g.chain(id)]);else{const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===id);g.sub(p,[...seq,...g.chain(id)],slot)}};
  const after=(id,seq)=>g.body(id,[...seq,...g.entries(id)]);
  const guard=(id,cond)=>g.plug(id,'CONDITION',[2,and(cond,b[id].inputs.CONDITION[1])]);
  const opToken=(i,t)=>and(eq(kind(i()),s('O')),eq(tok(i()),s(t)));

  // A format call is a normal named call. The late call-chain parser treated
  // the builtin name as a string value and evaluated the wrong argument span.
  const evalProc=g.proc('evalCtx828 %s %s %s');
  after(b[evalProc].next,[
    // A single quoted token cannot be a keyword or a call (e.g. "map").
    branch(and(eq(a('lo'),a('hi')),eq(kind(a('lo')),s('S'))),[
      call('atom %s',a('lo')),...leave()
    ]),
    branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(a('lo')),s('format')),
    and(opToken(()=>add(a('lo'),n(1)),'('),opToken(()=>a('hi'),')')))),[
    call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),
    branch(eq(v('scanEnd830'),a('hi')),[
      call('lookup %s',s('format')),
      branch(eq(v('found'),n(0)),[call('nameHas776FnName %s',s('format')),
        branch(eq(v('cs776found'),n(0)),[call('callfn %s %s %s',s('format'),add(a('lo'),n(2)),sub(a('hi'),n(1))),...leave()])
      ])
    ])
  ])]);

  // Evaluate the right operand once. Python expands a tuple value regardless
  // of whether it was spelled as a literal, variable, or function result.
  // Preserve the legacy rendering state across recursive percent formatting.
  const pct=g.proc('pctfmt %s %s %s');
  const pseq=reg('Percent operand tuple'), pi=reg('Percent operand index'), pn=reg('Percent operand count');
  const pctData='percent format evaluated operand %s %s %s';
  const pctDataDef=g.define(pctData,['fmt','lo','hi'],false);
  const rest=g.chain('bdatase_318kipbex');
  const pctVars=['pvout','pvi','pvk','pvc','pvspec','pvkey','pvv','pvt','pvd','pcsrc','z736cv',pseq,pi,pn];
  const oldListSave=name=>[set(pi,g.len(name)),until(lt(v(pi),n(1)),[g.add('VStack',item(name,v(pi))),g.change(pi,-1)]),g.add('VStack',g.len(name))];
  const oldListRestore=name=>[set(pi,last('VStack')),g.del('VStack',s('last')),g.clear(name),g.repeat(v(pi),[g.add(name,last('VStack')),g.del('VStack',s('last'))])];
  g.body(pct,[
    ...save(pctVars),...oldListSave('PVal'),...oldListSave('PTyp'),
    call(pctData,a('fmt'),a('lo'),a('hi')),
    ...oldListRestore('PTyp'),...oldListRestore('PVal'),...restore(pctVars)
  ]);
  g.body(pctDataDef,[
    ev(a('lo'),a('hi')),branch(not(ok()),[stop()]),
    g.clear('PVal'),g.clear('PTyp'),
    branch(eq(v('evtype'),s('T')),[
      set(pseq,v('ev')),call('listlen %s',v(pseq)),set(pn,v('ev')),set(pi,n(1)),
      until(gt(v(pi),v(pn)),[call('listitem %s %s',v(pseq),v(pi)),g.add('PVal',v('ev')),g.add('PTyp',v('evtype')),g.change(pi,1)])
    ],[g.add('PVal',v('ev')),g.add('PTyp',v('evtype'))]),
    set('z736cv',s('')),...rest
  ]);

  // Quoted syntax characters are data, including commas and brackets.
  for(const id of ['bex232_14a4mjuyko','bex232_14a5aj5id8'])
    guard(id,eq(kind(v('tqek')),s('O')));
  // Method-chain scanners also need to distinguish quoted parentheses
  // from real delimiters before choosing the final top-level dot.
  for(const block of Object.values(b)){
    if(block.opcode==='data_changevariableby'&&block.fields.VARIABLE[0]==='zdd'){
      const parent=b[block.parent];
      if(parent?.opcode==='control_if')guard(block.parent,not(eq(kind(v('zdI')),s('S'))));
    }
  }
  // The final comma belongs to the argument list, not an empty argument.
  const mm=g.proc('minmax %s %s %s');
  g.body(mm,[branch(and(gt(a('hi'),a('lo')),opToken(()=>a('hi'),',')),[
    call('minmax %s %s %s',a('fn'),a('lo'),sub(a('hi'),n(1))),stop()
  ]),...g.entries(mm)]);

  // The ordering of sequences is lexicographic by *elements*, not the
  // serialization (which misorders 10 and 2, corrupting heap invariants).
  after('k+6eCwci:M;M64tD_umG',[branch(and(ok(),and(eq(a('lefttype'),v('evtype')),
    and(or(eq(a('lefttype'),s('T')),eq(a('lefttype'),s('L'))),
      or(or(eq(a('op'),s('<')),eq(a('op'),s('>'))),or(eq(a('op'),s('<=')),eq(a('op'),s('>='))))))),[
    set('lca',a('leftval')),set('lcat',a('lefttype')),set('lcb',v('ev')),set('lcbt',v('evtype')),call('lcmp'),
    set('ev',or(or(and(eq(a('op'),s('<')),lt(v('cmp'),n(0))),and(eq(a('op'),s('>')),gt(v('cmp'),n(0)))),
      or(and(eq(a('op'),s('<=')),not(gt(v('cmp'),n(0)))),and(eq(a('op'),s('>=')),not(lt(v('cmp'),n(0))))))),
    set('evtype',s('B')),set('evK',s('')),stop()
  ])]);

  // Accept any iterable for list.extend; use the interpreter's common
  // materialization protocol, preserving the receiver during callbacks.
  for(const id of ['bcontro_1bf3aqhgh','v5:Interpreter:1558']){
    g.sub(id,[
      ...save(['xa','xb','lmeth']),call('egSave764'),call('material830'),call('egRestore764'),...restore(['xa','xb','lmeth']),
      branch(not(ok()),[stop()]),
      branch(not(eq(v('evtype'),s('L'))),[set('p6v',v('ev')),set('p6t',v('evtype')),call('tname'),
        fail(join(join(s("TypeError: '"),v('p6msg')),s("' object is not iterable"))),stop()])
    ]);
  }
  // Zero raised to a positive fractional exponent is zero, not a domain
  // error. Negative zero powers still use the original zero check.
  g.plug('bcontro_y62ryimd','CONDITION',[2,lt(a('leftval'),n(0))]);
  const pw=g.proc('powval %s %s');
  g.body(pw,[branch(and(eq(a('base'),n(0)),gt(a('exp'),n(0))),[
    set('ev',n(0)),set('evtype',s('N')),set('evK',s('')),
    branch(or(g.contains(a('base'),s('.')),g.contains(a('exp'),s('.'))),[call('mkfloat %s',v('ev'))]),stop()
  ]),...g.entries(pw)]);

  // Nested unpacking in comprehensions must bind each structural field,
  // not count every identifier as one element of the immediate sequence.
  const endList=list('Comprehension unpack boundaries'), scan=reg('Comprehension unpack scan'),
    depth=reg('Comprehension unpack depth'), open=reg('Comprehension unpack opening'),
    start=reg('Comprehension unpack start'), finish=reg('Comprehension unpack finish');
  const row='bind comprehension row %s %s %s';
  const fields='bind structured comprehension fields %s %s %s %s %s';
  const field='bind structured comprehension field %s %s %s %s %s';
  g.body(g.define(field,['lo','hi','value','type','ref']),[
    branch(and(eq(a('lo'),a('hi')),eq(kind(a('lo')),s('I'))),[
      call('remember comprehension name %s',tok(a('lo'))),
      call('bind scoped tuple element %s %s %s %s',tok(a('lo')),a('value'),a('type'),a('ref')),stop()
    ]),
    call('unpack comprehension iterable %s %s %s %s',a('lo'),a('hi'),a('value'),a('type'))
  ]);
  g.body(g.define(fields,['data','base','count','index','lo']),[
    branch(or(gt(a('index'),a('count')),not(ok())),[stop()]),
    call('listitem %s %s',a('data'),a('index')),
    call(field,a('lo'),sub(item(endList,add(a('base'),a('index'))),n(1)),v('ev'),v('evtype'),v('itemRef827')),
    call(fields,a('data'),a('base'),a('count'),add(a('index'),n(1)),add(item(endList,add(a('base'),a('index'))),n(1)))
  ]);
  const split='split comprehension target %s %s %s %s';
  g.body(g.define(split,['lo','hi','data','base']),[
    set(scan,a('lo')),set(depth,n(0)),set(start,a('lo')),
    until(gt(v(scan),a('hi')),[
      branch(eq(kind(v(scan)),s('O')),[
        branch(g.contains(s('(['),tok(v(scan))),[g.change(depth,1)]),
        branch(g.contains(s(')]'),tok(v(scan))),[g.change(depth,-1)]),
        branch(and(eq(v(depth),n(0)),eq(tok(v(scan)),s(','))),[g.add(endList,v(scan)),set(start,add(v(scan),n(1)))])
      ]),g.change(scan,1)
    ]),
    branch(not(gt(v(start),a('hi'))),[g.add(endList,add(a('hi'),n(1)))]),
    call('listlen %s',a('data')),
    branch(not(eq(v('ev'),sub(g.len(endList),a('base')))),[
      branch(gt(v('ev'),sub(g.len(endList),a('base'))),[
        fail(join(join(s('ValueError: too many values to unpack (expected '),sub(g.len(endList),a('base'))),s(')')))
      ],[fail(join(join(join(join(s('ValueError: not enough values to unpack (expected '),sub(g.len(endList),a('base'))),s(', got ')),v('ev')),s(')')))])
    ],[call(fields,a('data'),a('base'),sub(g.len(endList),a('base')),n(1),a('lo'))]),
    until(not(gt(g.len(endList),a('base'))),[g.del(endList,s('last'))])
  ]);
  g.body(g.proc(row),[
    // Strip only an outer pair which encloses the complete target.
    branch(and(eq(kind(a('lo')),s('O')),g.contains(s('(['),tok(a('lo')))),[
      set(scan,a('lo')),set(depth,n(0)),set(finish,n(0)),
      until(or(gt(v(scan),a('hi')),gt(v(finish),n(0))),[
        branch(eq(kind(v(scan)),s('O')),[
          branch(g.contains(s('(['),tok(v(scan))),[g.change(depth,1)]),
          branch(g.contains(s(')]'),tok(v(scan))),[g.change(depth,-1),branch(eq(v(depth),n(0)),[set(finish,v(scan))])])
        ]),g.change(scan,1)
      ]),
      branch(eq(v(finish),a('hi')),[call(row,add(a('lo'),n(1)),sub(a('hi'),n(1)),a('data')),stop()])
    ]),
    call(split,a('lo'),a('hi'),a('data'),g.len(endList))
  ]);
  return {percentOperand:true,namedFormat:true,quotedArguments:true,trailingComma:true,sequenceOrdering:true,iterableExtend:true,structuredUnpacking:true,removed:sweep(g.t)};
}};
