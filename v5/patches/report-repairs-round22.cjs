'use strict';

const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'report-repairs-round22',
  apply(project) {
    const g = new Graph(project, 'report-repairs-round22');
    const { b } = g;
    const s = value => g.text(value);
    const n = value => g.num(value);
    const v = name => g.v(name);
    const a = name => g.arg(name);
    const row = (list, index) => g.item(list, index);
    const call = (name, ...args) => g.call(name, ...args);
    const eq = (left, right) => g.op('equals', left, right);
    const gt = (left, right) => g.op('gt', left, right);
    const sub = (left, right) => g.op('subtract', left, right);
    const and = (left, right) => g.block('operator_and', { OPERAND1: [2, left], OPERAND2: [2, right] });
    const or = (left, right) => g.block('operator_or', { OPERAND1: [2, left], OPERAND2: [2, right] });
    const not = test => g.block('operator_not', { OPERAND: [2, test] });
    const set = (name, value) => g.set(name, value);
    const branch = (test, yes, no) => g.branch(test, yes, no);
    const stop = () => g.block('control_stop', {}, { STOP_OPTION: ['this script', null] });
    const indexOf = (list, value) => g.block('data_itemnumoflist',
      { ITEM: g.rep(value) }, g.gen.LISTF(list));
    const all=(...xs)=>xs.reduce(and), any=(...xs)=>xs.reduce(or);
    const add=(x,y)=>g.op('add',x,y), mul=(x,y)=>g.op('multiply',x,y);
    const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
    const reg=name=>{g.gen.addVar('Interpreter',name,0);return name;};
    const list=name=>{g.gen.addList('Interpreter',name,[]);return name;};
    const write=(name,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(name));
    const after=(id,...blocks)=>g.body(id,[...blocks,...g.entries(id)]);
    const front=(id,...blocks)=>g.body(id,[...blocks,...g.entries(id)]);
    const scan=g.proc('numeric scan %s %s');
    const cond=reg('NC conditional if'),alt=reg('NC conditional else');
    front(scan,set(cond,n(0)),set(alt,n(0)));
    const depthTest='bcontro_ew73m9dy';
    g.sub(depthTest,[
      branch(and(eq(v('NC token'),s('if')),eq(v(cond),n(0))),[set(cond,v('NC scan'))]),
      branch(and(eq(v('NC token'),s('else')),eq(v(alt),n(0))),[set(alt,v('NC scan'))]),
      ...g.chain(b[depthTest].inputs.SUBSTACK[1])
    ]);
    // Lower conditionals to a lazy branch and a merge point. Pass patch
    // locations as procedure arguments, so nested expressions cannot clobber them.
    const choose='numeric choose %s %s %s %s';
    const expr=(lo,hi)=>call('numeric expression %s %s',lo,hi);
    const emit=(op,p=n(0))=>call('numeric emit %s %s %s %s %s',n(op),p,n(0),n(0),n(0));
    const here=()=>add(g.len('NC op'),n(1));
    const truth='numeric choose true %s %s %s %s %s';
    const other='numeric choose false %s %s %s';
    const invalid=()=>[set('NC bad',n(1)),stop()];
    const tr=g.define(truth,['lo','hi','ifpos','elsepos','jump']),fa=g.define(other,['lo','hi','jump']);
    g.body(g.define(choose,['lo','hi','ifpos','elsepos']),[
      branch(not(all(gt(a('ifpos'),a('lo')),gt(a('elsepos'),add(a('ifpos'),n(1))),gt(a('hi'),a('elsepos')))),invalid()),
      expr(add(a('ifpos'),n(1)),sub(a('elsepos'),n(1))),emit(14),
      call(truth,a('lo'),a('hi'),a('ifpos'),a('elsepos'),g.len('NC op'))
    ]);
    g.body(tr,[
      expr(a('lo'),sub(a('ifpos'),n(1))),emit(13),
      write('NC d',a('jump'),here()),
      call(other,add(a('elsepos'),n(1)),a('hi'),g.len('NC op'))
    ]);
    g.body(fa,[
      expr(a('lo'),a('hi')),write('NC a',a('jump'),here())
    ]);
    after('bcontro_110cy8y5o',branch(gt(v(cond),n(0)),[
      call(choose,a('lo'),a('hi'),v(cond),v(alt)),stop()
    ]));
    const floating=reg('NC numeric range candidate');
    const candidate=g.proc('numeric candidate scan %s');
    front(candidate,set(floating,n(0)));
    const src=()=>row('Src267',v('NC i'));
    const loop='bcontro_4aauz2rpm';
    g.sub(loop,[
      branch(any(g.contains(src(),s('.0')),g.contains(src(),s(' / ')),g.contains(src(),s(' += ')),g.contains(src(),s('continue'))),[set(floating,n(1))]),
      ...g.chain(b[loop].inputs.SUBSTACK[1])
    ]);
    g.body(candidate,[...g.entries(candidate),
      branch(all(eq(v('NC candidate'),n(0)),eq(v('NC temp'),n(1)),eq(v(floating),n(1)),
        gt(row('FnPN',a('fn')),n(0))),[set('NC candidate',n(1))])
    ]);
    // Inline an integer affine update, optionally wrapped in a numeric
    // division/remainder method. Resolve field and constants from tokens.
    // No dynamic/properties, user expressions, or approximate arithmetic.
    const guard=x=>branch(not(x),[stop()]);
    const at=i=>row('Tok',n(i)), kind=(i,k)=>eq(row('Kind',n(i)),s(k));
    const exact=(i,x)=>[call('nameEq776 %s %s',at(i),x),guard(eq(v('cs776ok'),n(1)))];
    const op=(i,x)=>guard(and(kind(i,'O'),eq(at(i),s(x))));
    const id=(i,x)=>[guard(kind(i,'I')),...exact(i,x)];
    const lex=i=>call('tokenize program row %s',i);
    const prefix='Affine ';
    const R=x=>reg(prefix+x), L=x=>list(prefix+x);
    const hit=R('hit'),slot=R('slot'),fn=R('function'),cursor=R('cursor'),key=R('index');
    const update=R('next'),bound=R('bound'),field=R('field'),factor=R('factor');
    const bias=R('bias'),mod=R('modulus'),mode=R('method'),scale=R('scale');
    const callee=R('wrapped method');
    const table=[field,factor,bias,mod,mode,scale,callee].map(x=>[x,L(x+' cache')]);
    const keys=L('function keys');
    front(g.hat('RUN'),...[keys,...table.map(x=>x[1])].map(x=>g.clear(x)));
    const until=(test,body)=>{const k=g.block('control_repeat_until',{CONDITION:[2,test]});g.sub(k,body);return k;};
    const trim=(start,end)=>[
      set(cursor,start),until(gt(v(cursor),end),[lex(v(cursor)),guard(eq(g.len('Tok'),n(0))),g.change(cursor,1)])
    ];
    const safeInt=x=>all(not(gt(n(0),x())),not(gt(x(),n(9007199254740991))),eq(g.op('mod',x(),n(1)),n(0)),
      not(g.contains(x(),s('.'))),not(g.contains(x(),s('e'))));
    const constant=(i,r)=>[guard(kind(i,'N')),guard(safeInt(()=>at(i))),set(r,at(i))];
    const cur=()=>row('FnStart',v(fn)),end=()=>row('FnEnd',v(fn));
    const plain=()=>all(eq(row('FnKind',v(fn)),s('D')),eq(row('CloL',v(fn)),n(0)),
      eq(indexOf('ClassStart827',cur()),n(0)),eq(indexOf('Raw method ids',v(fn)),n(0)));
    const recognize='recognize affine method %s';
    g.body(g.define(recognize,['owner']),[
      set(callee,s('')),set(mode,n(0)),set(scale,n(1)),guard(plain()),lex(cur()),
      branch(and(eq(g.len('Tok'),n(8)),eq(at(1),s('return'))),[
        ...id(1,s('return')),...id(2,s('self')),op(3,'.'),guard(kind(4,'I')),op(5,'('),op(6,')'),
        branch(eq(at(7),s('/')),[
          op(7,'/'),guard(eq(row('FnPN',v(fn)),n(0))),guard(kind(8,'N')),
          guard(gt(at(8),n(0))),set(scale,at(8)),set(mode,n(2))
        ],[
          op(7,'%'),guard(eq(row('FnPN',v(fn)),n(1))),
          ...id(8,row('FnPar',row('FnPO',v(fn)))),set(mode,n(3))
        ]),
        set(callee,at(4)),set(field,join(join(a('owner'),s('.')),at(4))),
        ...trim(add(cur(),n(1)),end()),set(fn,indexOf('FnName',v(field))),guard(gt(v(fn),n(0))),
        call('nameEq776 %s %s',v(field),row('FnName',v(fn))),guard(eq(v('cs776ok'),n(1))),
        guard(plain()),lex(cur())
      ]),
      guard(eq(row('FnPN',v(fn)),n(0))),guard(eq(g.len('Tok'),n(15))),
      ...id(1,s('self')),op(2,'.'),guard(kind(3,'I')),set(field,at(3)),
      op(4,'='),op(5,'('),...id(6,s('self')),op(7,'.'),...id(8,v(field)),
      op(9,'*'),...constant(10,factor),op(11,'+'),...constant(12,bias),op(13,')'),op(14,'%'),...constant(15,mod),
      guard(gt(v(mod),n(0))),guard(gt(end(),cur())),
      lex(add(cur(),n(1))),guard(eq(g.len('Tok'),n(4))),
      ...id(1,s('return')),...id(2,s('self')),op(3,'.'),...id(4,v(field)),
      ...trim(add(cur(),n(2)),end()),branch(eq(v(mode),n(0)),[set(mode,n(1))]),set(hit,n(1))
    ]);
    const apply='try affine method %s %s %s %s';
    const m=()=>v(mode),lo=()=>a('lo'),hi=()=>a('hi');
    const argtok=i=>row('Tok',add(lo(),n(i)));
    const argkind=(i,k)=>eq(row('Kind',add(lo(),n(i))),s(k));
    const full=()=>join(join(row('InstCls',a('inst')),s('.')),a('meth'));
    g.body(g.define(apply,['inst','meth','lo','hi']),[
      set(hit,n(0)),
      guard(all(eq(g.len('Dynamic method key'),n(0)),eq(g.len('PropertyNames827'),n(0)),
        eq(g.len('PthN'),n(0)),eq(v('error'),s('')),eq(v('mode'),n(0)))),
      guard(all(...['__getattr__','__getattribute__','__setattr__'].map(k=>eq(indexOf('FnName',join(join(row('InstCls',a('inst')),s('.')),s(k))),n(0))))),
      call('attrfind %s %s',a('inst'),a('meth')),guard(eq(v('ev'),n(0))),
      set(fn,indexOf('FnName',full())),guard(gt(v(fn),n(0))),
      call('nameEq776 %s %s',full(),row('FnName',v(fn))),guard(eq(v('cs776ok'),n(1))),
      set(key,indexOf(keys,v(fn))),
      branch(eq(v(key),n(0)),[
        g.add(keys,v(fn)),call('egSave764'),call(recognize,row('InstCls',a('inst'))),call('egRestore764'),
        branch(eq(v(hit),n(0)),[set(mode,n(0))]),set(hit,n(0)),
        ...table.map(([r,l])=>g.add(l,v(r)))
      ],[
        ...table.map(([r,l])=>set(r,row(l,v(key))))
      ]),
      guard(gt(m(),n(0))),
      branch(gt(m(),n(1)),[call('attrfind %s %s',a('inst'),v(callee)),guard(eq(v('ev'),n(0)))]),
      branch(eq(m(),n(3)),[
        branch(eq(lo(),hi()),[
          branch(argkind(0,'N'),[set(bound,argtok(0))],[
            guard(argkind(0,'I')),call('lookup %s',argtok(0)),guard(gt(v('found'),n(0))),
            guard(eq(row('Types',v('found')),s('N'))),set(bound,row('Values',v('found')))
          ])
        ],[
          guard(all(eq(hi(),add(lo(),n(3))),eq(argtok(0),s('len')),argkind(0,'I'),eq(argtok(1),s('(')),
            argkind(2,'I'),eq(argtok(3),s(')')),eq(indexOf('Names',s('len')),n(0)))),
          call('lookup %s',argtok(2)),guard(gt(v('found'),n(0))),
          guard(any(eq(row('Types',v('found')),s('L')),eq(row('Types',v('found')),s('T')))),
          call('listlen %s',row('Values',v('found'))),set(bound,v('ev'))
        ]),guard(and(gt(v(bound),n(0)),safeInt(()=>v(bound))))
      ],[guard(gt(lo(),hi()))]),
      call('attrfind %s %s',a('inst'),v(field)),set(slot,v('ev')),guard(gt(v(slot),n(0))),
      guard(eq(row('IAttrType',v(slot)),s('N'))),guard(safeInt(()=>row('IAttrVal',v(slot)))),
      set(update,add(mul(row('IAttrVal',v(slot)),v(factor)),v(bias))),
      guard(not(gt(v(update),n(9007199254740991)))),
      set(update,g.op('mod',v(update),v(mod))),write('IAttrVal',v(slot),v(update)),
      set('ev',v(update)),set('evtype',s('N')),set('evK',s('')),set('valueRef827',n(0)),
      branch(eq(m(),n(2)),[call('mkfloat %s',g.op('divide',v(update),v(scale)))]),
      branch(eq(m(),n(3)),[set('ev',g.op('mod',v(update),v(bound)))]),set(hit,n(1))
    ]);
    front(g.proc('callmethW %s %s %s %s'),
      call(apply,a('inst'),a('meth'),a('lo'),a('hi')),branch(eq(v(hit),n(1)),[stop()]));
    const pairSourceId=g.define('numeric pair source %s %s',['lo','hi']);
    // A dense module-level numeric loop can use the ordinary speculative
    // numeric VM. Module symbols are snapshotted, never modified during
    // speculation. Publish all live locals and backing cells only after the
    // whole region has run and every value has a safe representation.
    const mr=x=>reg('Region '+x), ml=x=>list('Region '+x);
    const active=mr('active'), root=mr('row'), begin=mr('variables base'), cache=mr('cache row');
    const pos=mr('position'), name=mr('name'), ref=mr('ref'), committed=mr('committed');
    const slots=ml('names'), outputs=ml('values'), kinds=ml('types'), refs=ml('reference values');
    const bindings=ml('reference bindings');
    const originals=ml('original lists'),published=ml('published heaps'),attempts=ml('attempts');
    const open=()=>eq(v(active),n(1)),outer=()=>and(open(),eq(v('NC function'),v(root)));
    const loopUntil=(end,ops)=>until(or(gt(v(pos),end),eq(v('NV bad'),n(1))),[...ops,g.change(pos,1)]);
    const reject=()=>[set('NV bad',n(1)),stop()];
    const safe=test=>branch(not(test),reject());
    const seq=x=>or(eq(x(),s('L')),eq(x(),s('T')));
    const local=()=>row('NV local value',v(pos)),type=()=>row('NV local type',v(pos));
    front(g.hat('RUN'),set(active,n(0)),g.clear(attempts));
    after('bdataad_8w6iwxd8',branch(outer(),[g.add(slots,a('name'))]));
    after('bdataad_874prkix',branch(outer(),[g.add(slots,s(''))]));
    // Reject returns out of this synthetic module scope.
    after('bdatase_1avvyd3sz',branch(and(outer(),eq(at(1),s('return'))),invalid()));
    const unpack='numeric for pair %s %s %s %s';
    const unpackBody='numeric for pair head %s %s %s %s %s %s';
    const body=g.define(unpackBody,['row','left','right','sequence','index','value']);
    g.body(body,[
      emit(3,a('sequence')),call('numeric emit %s %s %s %s %s',n(1),n(0),s('N'),n(0),n(0)),emit(3,a('index')),
      call('numeric emit %s %s %s %s %s',n(12),a('sequence'),a('index'),a('value'),n(0)),
      g.add('NV aux',g.len('NC op')),emit(2,a('value')),
      call('numeric targets %s %s %s',n(2),a('right'),n(0)),
      call('numeric loop body %s %s %s',a('row'),row('NV aux',s('last')),row('NV aux',s('last'))),
      g.del('NV aux',s('last'))
    ]);
    g.body(g.define(unpack,['row','left','right','hi']),[
      call('numeric pair source %s %s',add(a('right'),n(2)),a('hi')),call('numeric new slot'),g.add('NV aux',v('NC slot')),
      call('numeric new slot'),g.add('NV aux',v('NC slot')),call('numeric new slot'),
      call(unpackBody,a('row'),a('left'),a('right'),row('NV aux',sub(g.len('NV aux'),n(1))),row('NV aux',s('last')),v('NC slot')),
      g.del('NV aux',s('last')),g.del('NV aux',s('last'))
    ]);
    after('bcontro_1brhxlxcp',branch(all(eq(at(1),s('for')),kind(2,'I'),eq(at(3),s(',')),
      kind(4,'I'),eq(at(5),s('in')),not(eq(at(6),s('enumerate'))),eq(row('Tok',g.len('Tok')),s(':'))),[
      call(unpack,a('row'),n(2),n(4),sub(g.len('Tok'),n(1))),stop()
    ]));
    after('bcontro_1brhxlxcp',branch(all(eq(at(1),s('for')),kind(2,'I'),eq(at(3),s(',')),
      kind(4,'I'),eq(at(5),s(',')),kind(6,'I'),eq(at(7),s('in')),eq(row('Tok',g.len('Tok')),s(':'))),[
      call(unpack,a('row'),n(2),n(6),sub(g.len('Tok'),n(1))),stop()
    ]));
    const read='numeric module import';
    g.body(g.define(read),[
      safe(eq(g.len(slots),g.len('NV local type'))),set(pos,n(1)),g.clear(originals),
      loopUntil(g.len(slots),[
        set(name,row(slots,v(pos))),g.add(originals,n(0)),
        branch(not(eq(v(name),s(''))),[
          call('lookup %s',v(name)),branch(gt(v('found'),n(0)),[
            set(ref,n(0)),branch(eq(row('Types',v('found')),s('L')),[
              call('refFind826 %s %s',v(name),n(0)),set(ref,v('rId826')),call('lookup %s',v(name))
            ]),
            branch(gt(v(ref),n(0)),[
              call('numeric import %s %s %s %s',row('RefData826',v(ref)),s('L'),n(0),v(ref))
            ],[call('numeric import %s %s %s %s',row('Values',v('found')),row('Types',v('found')),n(0),n(0))]),
            safe(eq(v('NV bad'),n(0))),
            write('NV local value',v(pos),v('NV val')),write('NV local type',v(pos),v('NV typ')),
            branch(eq(v('NV typ'),s('L')),[write(originals,v(pos),v('NV val'))])
          ])
        ])
      ]),set('NV import serial',v('NV heap serial'))
    ]);
    after('bproced_4gq3ye49f',branch(and(open(),eq(v('NV bad'),n(0))),[call(read)]));
    const stage='numeric module stage';
    g.body(g.define(stage),[
      g.clear(outputs),g.clear(kinds),g.clear(refs),g.clear(published),g.clear(bindings),
      set('NV export refs',n(1)),set(pos,n(1)),
      loopUntil(g.len('NV ref key'),[
        call('numeric export %s %s',row('NV ref heap',v(pos)),s('L')),g.add(refs,v('ev'))
      ]),
      set(pos,n(1)),loopUntil(g.len(slots),[
        g.add(bindings,n(0)),
        branch(or(eq(row(slots,v(pos)),s('')),eq(type(),s('U'))),[
          g.add(outputs,s('')),g.add(kinds,s(''))
        ],[
          branch(gt(row(originals,v(pos)),n(0)),[safe(and(eq(type(),s('L')),eq(row(originals,v(pos)),local())))]),
          branch(eq(type(),s('L')),[
            safe(eq(indexOf(published,local()),n(0))),g.add(published,local()),
            set(ref,indexOf('NV ref heap',local())),
            branch(gt(v(ref),n(0)),[write(bindings,v(pos),row('NV ref key',v(ref)))])
          ]),
          call('numeric export %s %s',local(),type()),g.add(outputs,v('ev')),g.add(kinds,v('evtype'))
        ])
      ]),set('NV export refs',n(0)),set(committed,n(1))
    ]);
    front(g.proc('numeric return'),branch(and(open(),eq(g.len('NV frame fn'),n(1))),[call(stage)]));
    const publish='numeric module publish';
    g.body(g.define(publish),[
      set(pos,n(1)),g.repeat(g.len(refs),[write('RefData826',row('NV ref key',v(pos)),row(refs,v(pos))),g.change(pos,1)]),
      set(pos,n(1)),g.repeat(g.len(slots),[
        branch(not(eq(row(kinds,v(pos)),s(''))),[
          call('assign %s %s %s',row(slots,v(pos)),row(outputs,v(pos)),row(kinds,v(pos))),
          branch(gt(row(bindings,v(pos)),n(0)),[call('bindRef827 %s %s',row(slots,v(pos)),row(bindings,v(pos)))])
        ]),g.change(pos,1)
      ])
    ]);
    const moduleRun='try numeric module loop';
    const columns=['FnName','FnPN','FnPO','FnKind','FnStart','FnEnd'];
    g.body(g.define(moduleRun),[
      set(committed,n(0)),guard(all(...columns.slice(1).map(x=>eq(g.len(x),g.len('FnName'))))),
      guard(eq(indexOf(attempts,v('pc')),n(0))),g.add(attempts,v('pc')),
      set(root,add(g.len('FnName'),n(1))),set(active,n(1)),set(begin,g.len('NC variable key')),g.clear(slots),
      g.add('FnName',s('@numeric_module')),g.add('FnPN',n(0)),g.add('FnPO',n(1)),g.add('FnKind',s('D')),
      g.add('FnStart',v('pc')),g.add('FnEnd',sub(row('Ends',v('pc')),n(1))),
      set('NC candidate',n(1)),call('numeric protected try %s',v(root)),set(active,n(0)),
      ...columns.map(x=>g.del(x,s('last'))),
      set(cache,indexOf('NC fn row',v(root))),branch(gt(v(cache),n(0)),[write('NC fn row',v(cache),n(-1))]),
      set(pos,n(1)),g.repeat(g.len(slots),[write('NC variable key',add(v(begin),v(pos)),s('@expired')),g.change(pos,1)]),
      set('retflag',n(0)),
      branch(all(eq(v('NV success'),n(1)),eq(v(committed),n(1)),eq(v('NV bad'),n(0))),[call(publish)],[set(committed,n(0))])
    ]);
    after('}6g:x(FKyfldR0?eG{,d',branch(all(eq(v('head'),s('for')),eq(v('mode'),n(0)),eq(g.len('FrGen'),n(0)),eq(g.len('LoopHead'),n(0))),[
      branch(all(eq(g.len('Tok'),n(8)),eq(at(3),s('in')),eq(at(4),s('range')),eq(at(5),s('(')),
          kind(6,'N'),gt(at(6),n(99)),eq(at(7),s(')')),eq(at(8),s(':')),eq(row('Elses',v('pc')),n(0))),[
        call(moduleRun),branch(eq(v(committed),n(1)),[set('pc',row('Ends',v('pc'))),stop()])
      ])
    ]));
    // Real-valued squares are valid for negative bases too. Do not take ln(x).
    after('bcontro_395j2iqlv',branch(and(eq(v('NV typ'),s('F')),eq(v('NV rhs'),n(2))),[
      g.add('NV value',mul(v('NV lhs'),v('NV lhs'))),g.add('NV type',s('F')),stop()
    ]));
    // Simple bounded slice: a[i:j]. Unsupported signs or steps replay.
    const sl='numeric bounded slice', sc=mr('slice cursor'), count=mr('slice size');
    front(g.proc('numeric suffix %s %s %s'),branch(all(
      gt(a('open'),a('lo')),eq(row('Tok',a('hi')),s(']')),gt(a('hi'),add(a('open'),n(3))),
      eq(row('Tok',add(a('open'),n(2))),s(':')),eq(row('Kind',add(a('open'),n(2))),s('O'))),[
      expr(a('lo'),sub(a('open'),n(1))),expr(add(a('open'),n(1)),add(a('open'),n(1))),
      expr(add(a('open'),n(3)),sub(a('hi'),n(1))),emit(71),stop()
    ]));
    const from=()=>add(row('NV heap start',v('NV val')),v(sc));
    const to=()=>add(row('NV heap start',v('NV heap')),sub(v(sc),v('NV lhs')));
    g.body(g.define(sl),[
      call('numeric pop two'),call('numeric pop'),
      safe(all(eq(v('NV ltype'),s('N')),eq(v('NV rtype'),s('N')),seq(()=>v('NV typ')),
        not(gt(n(0),v('NV lhs'))),not(gt(v('NV lhs'),v('NV rhs'))),
        not(gt(v('NV rhs'),row('NV heap size',v('NV val')))))),
      set(sc,v('NV lhs')),set(count,sub(v('NV rhs'),v('NV lhs'))),
      call('numeric allocate %s %s %s %s',v(count),v(count),v('NV typ'),n(0)),safe(eq(v('NV bad'),n(0))),
      g.repeat(v(count),[
        ...['NV heap type','NV heap value'].map(k=>write(k,to(),row(k,from()))),g.change(sc,1)
      ]),
      g.add('NV value',v('NV heap')),g.add('NV type',v('NV typ'))
    ]);
    const head='bcontro_48e2ynkvb',prev=b[head].parent;
    if(b[prev].next!==head)throw Error('numeric dispatch changed');
    const originalTail=g.entries(head);g.body(prev,[branch(eq(v('NV opcode'),n(71)),[call(sl)],[head]),...originalTail]);
    // Functions within a region may read a module binding when static
    // analysis proves the name is never assigned by that function.
    after('bproced_10gxht5kp',write('NC b',g.len('NC op'),row('Tok',a('lo'))));
    const resolve='numeric module load',curFn=()=>row('NV frame fn',s('last'));
    const scanpc=mr('read pc'),lastpc=mr('read end'),ci=mr('read function'),gi=mr('read slot');
    const globals=ml('global reads'),gv=ml('global values'),gtp=ml('global types');
    const gkey=mr('global key'),gx=mr('global index'),gcursor=mr('global cursor');
    after('bdatade_4f3mxbbls',g.clear(globals),g.clear(gv),g.clear(gtp));
    after('bdatade_1sngd223n',set(gcursor,n(1)),g.repeat(g.len(globals),[
      call('numeric mark root %s %s',row(gv,v(gcursor)),row(gtp,v(gcursor))),g.change(gcursor,1)
    ]));
    g.body(g.define(resolve),[
      safe(and(not(eq(v('NV b'),s(''))),not(and(open(),eq(curFn(),v(root)))))),
      branch(not(open()),[
        safe(and(eq(g.len('FnStack'),n(1)),or(eq(curFn(),v('NV outer fn')),eq(indexOf('NC variable key',join(join(v('NV outer fn'),s('|')),v('NV b'))),n(0))))),
        set(gkey,join(join(curFn(),s('|')),v('NV a'))),set(gx,indexOf(globals,v(gkey))),
        branch(gt(v(gx),n(0)),[
          g.add('NV value',row(gv,v(gx))),g.add('NV type',row(gtp,v(gx))),stop()
        ])
      ]),
      set(ci,indexOf('NC fn row',curFn())),set(scanpc,row('NC entry',v(ci))),
      safe(gt(v(scanpc),n(0))),set(lastpc,g.len('NC op')),
      branch(gt(g.len('NC entry'),v(ci)),[
        set(lastpc,sub(row('NC entry',add(v(ci),n(1))),n(1))),safe(gt(v(lastpc),v(scanpc)))
      ]),
      until(gt(v(scanpc),v(lastpc)),[
        safe(not(or(and(eq(row('NC op',v(scanpc)),n(3)),eq(row('NC a',v(scanpc)),v('NV a'))),
          and(eq(row('NC op',v(scanpc)),n(12)),or(eq(row('NC b',v(scanpc)),v('NV a')),eq(row('NC c',v(scanpc)),v('NV a'))))))),
        g.change(scanpc,1)
      ]),
      branch(not(open()),[
        call('lookup %s',v('NV b')),safe(gt(v('found'),n(0))),
        set(gi,v('found')),set(ref,n(0)),
        branch(eq(row('Types',v(gi)),s('L')),[
          call('refFind826 %s %s',v('NV b'),n(0)),set(ref,v('rId826'))
        ]),
        branch(gt(v(ref),n(0)),[
          safe(eq(indexOf('NV ref key',v(ref)),n(0))),
          call('numeric import %s %s %s %s',row('RefData826',v(ref)),s('L'),n(1),v(ref))
        ],[
          call('numeric import %s %s %s %s',row('Values',v(gi)),row('Types',v(gi)),n(1),n(0))
        ]),
        safe(eq(v('NV bad'),n(0))),
        g.add(globals,v(gkey)),g.add(gv,v('NV val')),g.add(gtp,v('NV typ')),
        g.add('NV value',v('NV val')),g.add('NV type',v('NV typ')),stop()
      ]),
      set(gi,indexOf(slots,v('NV b'))),safe(gt(v(gi),n(0))),
      call('nameEq776 %s %s',row(slots,v(gi)),v('NV b')),safe(eq(v('cs776ok'),n(1))),
      safe(not(eq(row('NV local type',v(gi)),s('U')))),
      g.add('NV value',row('NV local value',v(gi))),g.add('NV type',row('NV local type',v(gi)))
    ]);
    g.sub('bcontro_3x21ny5b9',[call(resolve)]);
    // Numeric, string and None primitives cannot compare equal across
    // domains. Never apply this shortcut to objects with rich comparison.
    const primitive=t=>any(...['Z','N','B','F'].map(k=>eq(v(t),s(k))));
    after('bcontro_350xr5egt',branch(and(or(eq(a('op'),n(27)),eq(a('op'),n(28))),
        or(and(eq(v('NV ltype'),s('S')),primitive('NV rtype')),and(eq(v('NV rtype'),s('S')),primitive('NV ltype')))),[
      g.add('NV value',sub(a('op'),n(27))),g.add('NV type',s('B')),stop()
    ]));
    // Only construct pairs when the compiler sees an immediately consuming
    // for/comprehension. Do not represent a first-class lazy iterator as a list.
    const pairOps='numeric pair source %s %s',zTok=i=>row('Tok',add(a('lo'),n(i))),zId=i=>eq(row('Kind',add(a('lo'),n(i))),s('I'));
    const plus=i=>add(a('lo'),n(i));
    g.body(pairSourceId,[
      branch(all(eq(a('hi'),plus(5)),zId(0),eq(zTok(0),s('zip')),eq(zTok(1),s('(')),zId(2),eq(zTok(3),s(',')),zId(4),eq(zTok(5),s(')'))),[
        expr(plus(2),plus(2)),expr(plus(4),plus(4)),emit(72,zTok(0)),stop()
      ]),
      branch(all(eq(a('hi'),plus(3)),zId(0),eq(zTok(0),s('enumerate')),eq(zTok(1),s('(')),zId(2),eq(zTok(3),s(')'))),[
        expr(plus(2),plus(2)),emit(72,zTok(0)),stop()
      ]),
      expr(a('lo'),a('hi'))
    ]);
    const zBuild='numeric build pairs',zlen=mr('pair count'),zi=mr('pair cursor'),zdst=mr('pair heap'),zt=mr('pair tuple');
    const zr=()=>eq(v('NV a'),s('zip')),ztag=x=>v('NV '+x+'type'),zval=x=>v('NV '+x+'hs');
    const zsize=x=>g.block('operator_length',{STRING:g.rep(zval(x))});
    const zsets=x=>[
      branch(eq(ztag(x),s('S')),[call('uScan829 %s %s',zval(x),n(1)),safe(eq(zsize(x),v('uLen829'))),branch(gt(v(zlen),zsize(x)),[set(zlen,zsize(x))])],[
        safe(any(eq(ztag(x),s('T')),eq(ztag(x),s('L')),eq(ztag(x),s('R')))),
        branch(and(zr(),eq(ztag(x),s('L'))),[safe(eq(row('NV heap locked',zval(x)),n(1)))]),
        branch(gt(v(zlen),row('NV heap size',zval(x))),[set(zlen,row('NV heap size',zval(x)))])
      ])
    ];
    const zget=x=>[
      branch(eq(ztag(x),s('S')),[
        set('NV val',g.block('operator_letter_of',{LETTER:g.rep(add(v(zi),n(1))),STRING:g.rep(zval(x))})),set('NV typ',s('S'))
      ],[call('numeric get index %s %s %s %s',zval(x),ztag(x),v(zi),s('N'))])
    ];
    const zput=(h,i)=>['value','type'].map((k,q)=>write('NV heap '+k,add(row('NV heap start',v(h)),i()),v(q?'NV typ':'NV val')));
    g.body(g.define(zBuild),[
      safe(all(eq(indexOf('Names',v('NV a')),n(0)),eq(indexOf('FnName',v('NV a')),n(0)),
        eq(indexOf('NC variable key',join(join(curFn(),s('|')),v('NV a'))),n(0)))),
      branch(zr(),[call('numeric pop two')],[call('numeric pop'),set('NV rhs',v('NV val')),set('NV rtype',v('NV typ'))]),
      set(zlen,n(257)),...zsets('r'),branch(zr(),zsets('l')),safe(gt(n(257),v(zlen))),
      call('numeric allocate %s %s %s %s',v(zlen),v(zlen),s('L'),n(1)),safe(eq(v('NV bad'),n(0))),set(zdst,v('NV heap')),
      set(zi,n(0)),g.repeat(v(zlen),[
        call('numeric allocate %s %s %s %s',n(2),n(2),s('T'),n(1)),safe(eq(v('NV bad'),n(0))),set(zt,v('NV heap')),
        branch(zr(),zget('l'),[set('NV val',v(zi)),set('NV typ',s('N'))]),...zput(zt,()=>n(0)),
        ...zget('r'),...zput(zt,()=>n(1)),set('NV val',v(zt)),set('NV typ',s('T')),...zput(zdst,()=>v(zi)),g.change(zi,1)
      ]),g.add('NV value',v(zdst)),g.add('NV type',s('L'))
    ]);
    const dispatch=g.entries(prev);
    g.body(prev,[branch(eq(v('NV opcode'),n(72)),[call(zBuild)],[dispatch[0]]),...dispatch.slice(1)]);
    const pairComp='numeric pair comprehension %s %s %s %s',pairEmit='numeric pair emit %s %s %s %s %s %s %s';
    const pairCompId=g.define(pairComp,['lo','hi','for','filter']),pairEmitId=g.define(pairEmit,['lo','hi','for','filter','source','index','target']);
    const foff=i=>add(a('for'),n(i)),fkind=i=>eq(row('Kind',foff(i)),s('I'));
    const pushTemp=()=>[call('numeric new slot'),g.add('NV aux',v('NC slot'))],back=i=>row('NV aux',sub(g.len('NV aux'),n(i)));
    const popTemp=()=>g.del('NV aux',s('last'));
    after('bcontro_wlpkrufc',branch(all(fkind(1),eq(row('Tok',foff(2)),s(',')),fkind(3),eq(row('Tok',foff(4)),s('in')),
      or(eq(row('Tok',foff(5)),s('zip')),eq(row('Tok',foff(5)),s('enumerate')))),[
      call('numeric scan %s %s',foff(5),a('hi')),call(pairComp,a('lo'),a('hi'),a('for'),v(cond)),stop()
    ]));
    g.body(pairCompId,[
      call('numeric emit %s %s %s %s %s',n(6),n(0),s('L'),n(0),n(0)),
      branch(gt(a('filter'),n(0)),[call(pairOps,foff(5),sub(a('filter'),n(1)))],[call(pairOps,foff(5),a('hi'))]),
      ...[1,3].flatMap(i=>[call('numeric new slot'),g.add('NC shadow name',row('Tok',foff(i))),g.add('NC shadow slot',v('NC slot'))]),
      ...pushTemp(),...pushTemp(),call('numeric new slot'),
      call(pairEmit,a('lo'),a('hi'),a('for'),a('filter'),back(1),back(0),v('NC slot')),popTemp(),popTemp(),
      ...[1,3].flatMap(()=>[g.del('NC shadow name',s('last')),g.del('NC shadow slot',s('last'))])
    ]);
    g.body(pairEmitId,[
      emit(3,a('source')),call('numeric emit %s %s %s %s %s',n(1),n(0),s('N'),n(0),n(0)),emit(3,a('index')),
      call('numeric emit %s %s %s %s %s',n(12),a('source'),a('index'),a('target'),n(0)),
      g.add('NV aux',g.len('NC op')),emit(2,a('target')),call('numeric targets %s %s %s',foff(1),foff(3),n(0)),
      branch(gt(a('filter'),n(0)),[
        expr(add(a('filter'),n(1)),a('hi')),call('numeric emit %s %s %s %s %s',n(14),n(0),n(0),n(0),back(0))
      ]),
      call('numeric comprehension emit %s %s %s',a('lo'),foff(-1),back(0)),popTemp()
    ]);
    g.sub(loop,[branch(or(g.contains(src(),s('zip(')),g.contains(src(),s('enumerate('))),[set('NC temp',n(1)),set(floating,n(1))]),...g.chain(b[loop].inputs.SUBSTACK[1])]);
    // A comma in a generator target belongs to the generator, not to the
    // argument list of the enclosing call.
    after('bproced_jdxawina',branch(and(gt(v('NC first for'),n(0)),gt(v('NC first comma'),v('NC first for'))),[
      expr(a('lo'),a('hi')),set('NC arg count',n(1)),stop()
    ]));
    // The ordinary expression fast path must respect lexical function
    // bindings too, including when numerical compilation declines the loop.
    front(g.proc('azCreate830 %s %s %s %s'),branch(or(eq(a('mode'),s('enumerate')),eq(a('mode'),s('zip'))),[
      call('lookup %s',a('mode')),branch(and(gt(v('found'),n(0)),eq(row('Types',v('found')),s('F'))),[
        call('dispatch callable %s %s %s %s',a('mode'),a('lo'),a('hi'),n(1)),stop()
      ])
    ]));
    return {removed: sweep(g.t)};
  }
};
