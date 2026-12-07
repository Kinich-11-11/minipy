'use strict';
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round15',apply(project){
  const g=new Graph(project,'report-repairs-round15'),b=g.b;
  const v=x=>g.v(x),a=x=>g.arg(x),s=x=>g.text(x),n=x=>g.num(x);
  const call=(name,...args)=>g.call(name,...args),set=(name,x)=>g.set(name,x);
  const eq=(x,y)=>g.op('equals',x,y),lt=(x,y)=>g.op('lt',x,y),gt=(x,y)=>g.op('gt',x,y);
  const add=(x,y)=>g.op('add',x,y),sub=(x,y)=>g.op('subtract',x,y);
  const and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
  const len=x=>g.block('operator_length',{STRING:g.rep(x)});
  const item=(name,i)=>g.item(name,i),last=name=>item(name,s('last'));
  const tok=i=>item('Tok',i),kind=i=>item('Kind',i);
  const index=(list,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(list));
  const branch=(cond,yes,no)=>g.branch(cond,yes,no);
  const stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]});
  const until=(cond,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,cond]});g.sub(id,body);return id};
  const fail=x=>call('fail %s',x),ok=()=>eq(v('error'),s(''));
  const ev=(lo,hi)=>call('evalCtx828 %s %s %s',lo,hi,n(0));
  const reg=name=>{g.gen.addVar('Interpreter',name,0);return name};
  const save=names=>names.map(x=>g.add('VStack',v(x)));
  const restore=names=>[...names].reverse().flatMap(x=>[set(x,last('VStack')),g.del('VStack',s('last'))]);
  const precede=(id,seq)=>{const p=b[id].parent;if(b[p].next===id)g.body(p,[...seq,...g.chain(id)]);else{const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===id);g.sub(p,[...seq,...g.chain(id)],slot)}};
  const after=(id,seq)=>g.body(id,[...seq,...g.entries(id)]);
  const replace=(id,seq)=>{const p=b[id].parent,rest=g.entries(id);if(b[p].next===id)g.body(p,[...seq,...rest]);else{const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===id);g.sub(p,[...seq,...rest],slot)}};
  const guard=(id,cond)=>g.plug(id,'CONDITION',[2,and(cond,b[id].inputs.CONDITION[1])]);
  const seqType=x=>or(eq(x(),s('L')),or(eq(x(),s('D')),eq(x(),s('E'))));
  const leave=()=>[set('fnlimit',last('Expression depth entries')),g.del('Expression depth entries',s('last')),stop()];

  // The binder must decode a stored default using the same escaping rules
  // as the function declaration encoder; mutable defaults are written back
  // with the same representation.
  after('bproced_8be1x2r10',[call('lunesc %s',v('ev'))]);
  precede('bdatare_sngncd6b1',[call('lesc %s',item('Values',v('found')))]);
  g.plug('bdatare_sngncd6b1','ITEM',g.rep(join(g.block('operator_letter_of',{LETTER:g.num(1),STRING:g.rep(v('dwo'))}),join(item('Types',v('found')),v('ev')))));

  // Native and user callbacks already have evaluated arguments. Do not
  // parse a synthetic call a second time after the callee restores its row.
  const ap=g.proc('apply830 %s %s %s %s');
  const originalCheck=b[ap].next;
  g.plug(originalCheck,'CONDITION',[2,and(not(eq(a('ft'),s('ƒ'))),b[originalCheck].inputs.CONDITION[1])]);
  const temp=()=>join(s('@lazy830:'),join(a('serial'),s(':0')));
  replace('bproced_1w4i3i3t3',[
    branch(eq(a('ft'),s('native')),[call('callfn %s %s %s',a('fn'),n(3),sub(v('count'),n(1)))],[
      branch(eq(a('ft'),s('F')),[call('calluser %s %s %s',temp(),n(3),sub(v('count'),n(1)))],[
        call('invoke callable value %s %s %s %s',a('fn'),a('ft'),n(3),sub(v('count'),n(1)))
      ])
    ])
  ]);
  const az=g.proc('azArg830 %s %s %s %s');
  // Convert the interpreter's existing str descriptor representation to
  // the native-call descriptor, only for actual string type attributes.
  const azEval=g.entries(az).find(id=>b[id].opcode==='procedures_call'&&b[id].mutation.proccode==='eval %s %s');
  if(!azEval)throw Error('expected azArg evaluator');
  after(azEval,[branch(and(ok(),and(eq(v('evtype'),s('S')),and(eq(sub(a('hi'),a('lo')),n(2)),and(eq(tok(a('lo')),s('str')),eq(tok(add(a('lo'),n(1))),s('.')))))),[
    call('substr %s %s %s',v('ev'),n(20),sub(len(v('ev')),n(1))),set('evtype',s('native')),set('evK',s('')),stop()
  ])]);

  // Iterators participate in any/all lazily, stopping immediately once the
  // result is known. This also handles generator and dictionary iterators.
  const aa='any all iterator %s %s %s';
  g.body(g.define(aa,['fn','it','type']),[
    until(not(ok()),[
      call('egSave764'),call('nextPull785 %s %s',a('it'),a('type')),call('egRestore764'),call('checkEnd827'),
      branch(eq(v('lazyEOF827'),n(1)),[set('ev',eq(a('fn'),s('all'))),set('evtype',s('B')),set('evK',s('')),stop()]),
      branch(not(ok()),[stop()]),call('truth %s %s',v('ev'),v('evtype')),
      branch(or(and(eq(a('fn'),s('any')),eq(v('truthv'),n(1))),and(eq(a('fn'),s('all')),eq(v('truthv'),n(0)))),[
        set('ev',v('truthv')),set('evtype',s('B')),set('evK',s('')),stop()
      ])
    ])
  ]);
  const anyall=g.proc('anyall %s %s %s');
  g.body(anyall,[branch(not(or(eq(a('vt'),s('L')),or(eq(a('vt'),s('T')),eq(a('vt'),s('S'))))),[
    call('asIter830 %s %s %s',a('vv'),a('vt'),n(0)),branch(ok(),[call(aa,a('fn'),v('ev'),v('evtype'))]),stop()
  ]),...g.entries(anyall)]);
  // Don't eagerly drain a generator before any/all.
  replace('bcontro_r14xk6u0a',[]);
  // Existing sorted(key=...) and sorted(reverse=...) paths need to
  // materialize lazy iterators before requiring a list.
  for(const id of ['bproced_8dwin4ile','bproced_btzn3tbdj','bwr_pcse61ww6']){
    const outer=b[id].parent;
    precede(outer,[branch(or(eq(v('evtype'),s('Y')),eq(v('evtype'),s('G'))),[call('egSave764'),call('material830'),call('egRestore764')])]);
  }

  // A dictionary getter is a genuine bound callable, not a lookup of an
  // ordinary field. Retain the receiver's ref id so later changes are seen.
  const getter='bind dictionary getter %s %s %s';
  g.body(g.define(getter,['data','ref','name']),[
    branch(and(gt(a('ref'),n(0)),eq(item('RefData826',a('ref')),a('data'))),[set('rId826',a('ref'))],[
      call('refGet826 %s %s %s',a('name'),a('data'),g.len('FrGen')),
      branch(not(eq(a('name'),s(''))),[call('bindRef827 %s %s',a('name'),v('rId826'))])
    ]),
    set('ev',join(s('@dict-get:'),v('rId826'))),set('evtype',s('M')),set('evK',s(''))
  ]);
  for(const [id,readName,owner] of [
    ['bproced_dga1hphz6',()=>tok(add(a('lo'),n(2))),()=>tok(a('lo'))],
    ['bproced_dh1m1v1hl',()=>tok(add(a('lo'),n(2))),()=>tok(a('lo'))],
    ['bproced_dg22afvb2',()=>v('atnm'),()=>s('')],
    ['bproced_dgiciu2ct',()=>v('atnm'),()=>s('')]
  ])precede(id,[branch(and(eq(v('p6t'),s('D')),eq(readName(),s('get'))),[
    call(getter,v('p6v'),v('valueRef827'),owner()),...leave()
  ])]);
  const cb=g.proc('callBound787 %s %s %s');
  g.body(cb,[call('substr %s %s %s',a('m'),n(1),n(10)),branch(eq(v('ev'),s('@dict-get:')),[
    call('substr %s %s %s',a('m'),n(11),len(a('m'))),
    call('dictmeth %s %s %s %s %s',item('RefData826',v('ev')),s(''),s('get'),a('lo'),a('hi')),stop()
  ]),...g.entries(cb)]);
  for(const id of ['bdatase_bw1dd4799','bdatase_jwomfg9n3','bdatase_17udper9cc'])
    replace(id,[branch(eq(v('evtype'),s('M')),[set('p4bi',n(2)),set('p4bin',v('ev'))],[set('p4fn',item('FnName',v('ev')))])]);
  const cval=g.proc('callval'), cvChain=g.entries(cval);
  const cvIf=cvChain[2];
  g.body(cval,[...cvChain.slice(0,2),branch(eq(v('p4bi'),n(2)),[
    call('callBound787 %s %s %s',v('p4bin'),n(1),g.len('Tok'))
  ],[cvIf]),...cvChain.slice(3)]);

  // Python accepts bool in numeric percent conversions (but retains its
  // normal textual repr for %s, %r and %a).
  const pct=g.proc('pctitem %s %s %s %s');
  g.body(pct,[branch(and(eq(a('vt'),s('B')),g.contains(s('diouxXeEfFgG'),a('conv'))),[
    call('pctitem %s %s %s %s',a('vv'),s('N'),a('spec'),a('conv')),stop()
  ]),...g.entries(pct)]);
  // int(string) accepts integer literals only; a fractional string must
  // raise rather than truncate (numeric float arguments still truncate).
  for(const [id,block] of Object.entries(b)){
    if(block.opcode!=='procedures_call'||block.mutation.proccode!=='trimsp %s')continue;
    const prev=b[block.parent];
    if(prev?.fields?.VARIABLE?.[0]!=='p6v')continue;
    let p=id;while(b[p]?.parent)p=b[p].parent;
    if(p!==g.proc('intrinsic call %s %s %s %s'))continue;
    precede(id,[branch(and(eq(a('fn'),s('int')),and(eq(v('evtype'),s('S')),or(g.contains(v('ev'),s('.')),g.contains(v('ev'),s('e'))))),[
      call('castmsg %s',s('int')),fail(join(s('ValueError: '),v('p6msg'))),stop()
    ])]);
  }

  // Read explicitly assigned function metadata first; otherwise return
  // the declaration's name or first string-literal documentation statement.
  const fnAttr=g.proc('function attribute read %s %s');
  const doc='read function docstring %s';
  g.body(g.define(doc,['id']),[
    call('egSave764'),call('tokenize %s',item('Src267',item('FnStart',a('id')))),
    branch(and(eq(g.len('Tok'),n(1)),eq(kind(n(1)),s('S'))),[
      set('ev',tok(n(1))),set('evtype',s('S'))
    ],[set('ev',s('')),set('evtype',s('Z'))]),
    call('egRestore764'),set('evK',s(''))
  ]);
  g.body(fnAttr,[
    call('attrfind %s %s',join(s('@function:'),a('id')),a('name')),
    branch(gt(v('ev'),n(0)),[
      set('evtype',item('IAttrType',v('ev'))),
      branch(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))),[
        call('attrRef827 %s %s',v('ev'),item('IAttrVal',v('ev')))
      ],[set('ev',item('IAttrVal',v('ev')))]),set('evK',s('')),stop()
    ]),
    branch(eq(a('name'),s('__doc__')),[call(doc,a('id')),stop()]),
    ...g.entries(fnAttr)
  ]);
  for(const [id,name] of [['bcontro_wc7du15bf',()=>tok(add(a('lo'),n(2)))],['bcontro_wcxrj60cv',()=>v('atnm')]])
    g.sub(id,[call('function attribute read %s %s',v('ev'),name())]);
  g.sub('bcontro_15tetf9up6',[call('function attribute read %s %s',v('ev'),s('__name__')),...leave()]);

  // min/max with a default have a distinct iterable form. The default
  // is evaluated once and is used only if iteration yields no values.
  const bestV='Default minmax values',bestT='Default minmax types',bestH='Default minmax has value';
  for(const list of [bestV,bestT,bestH])g.gen.addList('Interpreter',list,[]);
  const putLast=(name,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(s('last')),ITEM:g.rep(x)},g.gen.LISTF(name));
  const minloop='minmax default iteration %s %s %s';
  g.body(g.define(minloop,['fn','it','type']),[
    until(not(ok()),[
      call('egSave764'),call('nextPull785 %s %s',a('it'),a('type')),call('egRestore764'),call('checkEnd827'),
      branch(or(not(ok()),eq(v('lazyEOF827'),n(1))),[stop()]),
      branch(eq(last(bestH),n(0)),[putLast(bestH,n(1)),putLast(bestV,v('ev')),putLast(bestT,v('evtype'))],[
        g.add('VStack',v('ev')),g.add('VStack',v('evtype')),
        set('lca',v('ev')),set('lcat',v('evtype')),set('lcb',last(bestV)),set('lcbt',last(bestT)),call('lcmp'),
        branch(or(and(eq(a('fn'),s('max')),gt(v('cmp'),n(0))),and(eq(a('fn'),s('min')),lt(v('cmp'),n(0)))),[
          putLast(bestT,last('VStack')),putLast(bestV,item('VStack',sub(g.len('VStack'),n(1))))
        ]),g.del('VStack',s('last')),g.del('VStack',s('last'))
      ])
    ])
  ]);
  const minselect='select minmax iterable default %s %s %s %s %s';
  g.body(g.define(minselect,['fn','data','type','default','dt']),[
    g.add(bestV,a('default')),g.add(bestT,a('dt')),g.add(bestH,n(0)),
    call('asIter830 %s %s %s',a('data'),a('type'),n(0)),
    branch(ok(),[call(minloop,a('fn'),v('ev'),v('evtype'))]),
    set('ev',last(bestV)),set('evtype',last(bestT)),set('evK',s('')),
    g.del(bestH,s('last')),g.del(bestT,s('last')),g.del(bestV,s('last'))
  ]);
  const mindef='minmax default arguments %s %s %s %s';
  g.body(g.define(mindef,['fn','lo','cut','hi']),[
    ev(a('lo'),sub(a('cut'),n(1))),branch(not(ok()),[stop()]),
    g.add('VStack',v('ev')),g.add('VStack',v('evtype')),
    ev(add(a('cut'),n(3)),a('hi')),
    branch(ok(),[call(minselect,a('fn'),item('VStack',sub(g.len('VStack'),n(1))),last('VStack'),v('ev'),v('evtype'))]),
    g.del('VStack',s('last')),g.del('VStack',s('last'))
  ]);
  const eproc=g.proc('evalCtx828 %s %s %s'), defaultCut=reg('Default minmax comma');
  after(b[eproc].next,[
    branch(and(eq(kind(a('lo')),s('I')),and(or(eq(tok(a('lo')),s('min')),eq(tok(a('lo')),s('max'))),and(eq(tok(add(a('lo'),n(1))),s('(')),eq(tok(a('hi')),s(')'))))),[
      call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),
      branch(eq(v('scanEnd830'),a('hi')),[
        call('lookup %s',tok(a('lo'))),
        branch(eq(v('found'),n(0)),[
          call('hascomma %s %s',add(a('lo'),n(2)),sub(a('hi'),n(1))),
          branch(and(eq(v('tqhcm'),n(1)),and(eq(tok(add(v('tqcpz'),n(1))),s('default')),eq(tok(add(v('tqcpz'),n(2))),s('=')))),[
            set(defaultCut,v('tqcpz')),call('hascomma %s %s',add(v(defaultCut),n(3)),sub(a('hi'),n(1))),
            branch(eq(v('tqhcm'),n(0)),[call(mindef,tok(a('lo')),add(a('lo'),n(2)),v(defaultCut),sub(a('hi'),n(1))),...leave()]),
            branch(eq(v('tqcpz'),sub(a('hi'),n(1))),[call(mindef,tok(a('lo')),add(a('lo'),n(2)),v(defaultCut),sub(a('hi'),n(2))),...leave()])
          ])
        ])
      ])
    ])
  ]);

  // A starred argument can be any iterable, including dict views.
  after('bproced_14d5ssf0fa',[
    branch(and(ok(),not(or(eq(v('evtype'),s('T')),or(eq(v('evtype'),s('L')),or(eq(v('evtype'),s('E')),eq(v('evtype'),s('S'))))))),[
      call('egSave764'),call('material830'),call('egRestore764')
    ])
  ]);
  // Set algebra methods accept multiple arbitrary iterables; use one
  // common fold over the evaluated argument tuple.
  const setFold='set algebra arguments %s %s %s %s %s';
  g.body(g.define(setFold,['op','data','args','pos','count']),[
    branch(gt(a('pos'),a('count')),[set('ev',a('data')),set('evtype',s('E')),set('evK',s('')),stop()]),
    call('listitem %s %s',a('args'),a('pos')),
    call('egSave764'),call('material830'),call('egRestore764'),
    branch(not(ok()),[stop()]),
    branch(not(eq(v('evtype'),s('L'))),[fail(s('TypeError: set operation requires an iterable')),stop()]),
    call('setnorm %s',v('ev')),call('setop %s %s %s',a('op'),a('data'),v('ev')),
    call(setFold,a('op'),v('ev'),a('args'),add(a('pos'),n(1)),a('count'))
  ]);
  const setApply='set algebra apply %s %s %s %s %s';
  g.body(g.define(setApply,['op','data','args','nm','mutate']),[
    call('listlen %s',a('args')),call(setFold,a('op'),a('data'),a('args'),n(1),v('ev')),
    branch(and(ok(),eq(a('mutate'),n(1))),[
      call('assign %s %s %s',a('nm'),v('ev'),s('E')),call('publish %s',a('nm')),set('ev',s('')),set('evtype',s('Z')),set('evK',s(''))
    ])
  ]);
  const setm=g.proc('setmeth %s %s %s %s %s');
  const setMethods=[['union','|',0],['difference','-',0],['intersection','&',0],['difference_update','-',1],['intersection_update','&',1]];
  g.body(setm,[
    ...setMethods.map(([method,op,mutate])=>branch(eq(a('meth'),s(method)),[
      call('ex232args %s %s',a('lo'),a('hi')),branch(ok(),[call(setApply,s(op),a('rec'),v('ev'),a('nm'),n(mutate))]),stop()
    ])),...g.entries(setm)
  ]);

  return {defaultValues:true,callbackDispatch:true,lazyConsumers:true,boundDictionaryGetter:true,numericFormatting:true,metadata:true,minmaxDefault:true,setAlgebra:true,removed:sweep(g.t)};
}};
