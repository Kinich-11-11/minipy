'use strict';
const { Graph, sweep } = require('../graph.cjs');

module.exports = { id: 'report-repairs-round12', apply(project) {
  const g = new Graph(project, 'report-repairs-round12'), b = g.b;
  const v = name => g.v(name), a = name => g.arg(name), s = value => g.text(value), n = value => g.num(value);
  const call = (name,...args) => g.call(name,...args), set = (name,value) => g.set(name,value);
  const eq = (x,y) => g.op('equals',x,y), gt = (x,y) => g.op('gt',x,y), lt = (x,y) => g.op('lt',x,y);
  const add = (x,y) => g.op('add',x,y), sub = (x,y) => g.op('subtract',x,y);
  const and = (x,y) => g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const or = (x,y) => g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const not = x => g.block('operator_not',{OPERAND:[2,x]});
  const join = (x,y) => g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
  const letter = (i,x) => g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)});
  const length = x => g.block('operator_length',{STRING:g.rep(x)});
  const item = (name,i) => g.item(name,i), last = name => item(name,s('last'));
  const index = (list,x) => g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(list));
  const replace = (list,i,x) => g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(list));
  const stop = () => g.block('control_stop',{},{STOP_OPTION:['this script',null]});
  const tok = i => item('Tok',i), kind = i => item('Kind',i);
  const branch = (cond,yes,no) => g.branch(cond,yes,no);
  const after = (id,seq) => g.body(id,[...seq,...g.entries(id)]);
  const first = (proc,seq) => after(g.proc(proc),seq);
  const until = (cond,body) => { const k=g.block('control_repeat_until',{CONDITION:[2,cond]});g.sub(k,body);return k; };
  const reg = name => { g.gen.addVar('Interpreter',name,0); return name; };
  const save = names => names.map(name=>g.add('VStack',v(name)));
  const restore = names => [...names].reverse().flatMap(name=>[set(name,last('VStack')),g.del('VStack',s('last'))]);
  const ret = (value,type) => [set('ev',value),set('evtype',s(type)),set('evK',s(''))];
  const dispatch = 'dispatch callable %s %s %s %s';

  // Register each suite recursively. The internal key cannot collide with a Python
  // identifier. Expose the class value through the ordinary class attribute table.
  const suite='register class suite', nested='register nested class %s %s %s %s';
  const suiteDef=g.define(suite), branchId='bcontro_4yrkq01ae';
  g.body(suiteDef,g.chain(b[branchId].inputs.SUBSTACK[1]));
  g.sub(branchId,[call(suite)]);
  const inner=()=>join(a('owner'),join(s(':'),a('name')));
  const nestingRegs=['pc','ck','ccls','cclsK','cax','ccsav','canm','curcls','dest','pending','head','count'];
  g.body(g.define(nested,['owner','name','line','end']),[
    ...save(nestingRegs),set('pc',a('line')),replace('Tok',n(2),inner()),call(suite),...restore(nestingRegs),
    branch(eq(v('error'),s('')),[call('aset %s %s %s %s',a('owner'),a('name'),s('C'),inner())]),
    set('ck',sub(a('end'),n(1)))
  ]);
  after('bproced_22fbji7u8',[branch(and(eq(tok(n(1)),s('class')),eq(item('Indents',v('ck')),v('class suite indent'))),[
    call(nested,v('ccls'),tok(n(2)),v('ck'),item('Ends',v('ck')))
  ])]);
  // A whole method body is registered by regdef. Its lines cannot contain
  // additional direct members of this class.
  after('bdatase_4yiotne0i',[set('ck',sub(item('Ends',v('ck')),n(1)))]);
  const instClass=()=>item('InstCls',a('inst'));
  after('bproced_192aw3o4z',[branch(and(gt(v('ev'),n(0)),eq(item('IAttrType',v('ev')),s('C'))),[
    call(dispatch,item('IAttrVal',v('ev')),a('lo'),a('hi'),n(0)),stop()])]);
  after('bcontro_19ce9bdhm',[branch(gt(index('ClsName',join(instClass(),join(s(':'),a('meth')))),n(0)),[
    call('class lookup mro %s %s',instClass(),a('meth')),
    branch(and(gt(v('ev'),n(0)),eq(item('IAttrType',v('ev')),s('C'))),[
      call(dispatch,item('IAttrVal',v('ev')),a('lo'),a('hi'),n(0)),stop()])])]);

  // Decimal separators are valid only between digits.
  for (const loop of ['bcontro_5tbmgrdl5','bcontro_5ussfyecy']) {
    const tail=g.chain(b[loop].inputs.SUBSTACK[1]).at(-1);
    const digit=i=>g.contains(s('0123456789'),letter(i,a('source')));
    after(tail,[branch(and(eq(letter(v('ep'),a('source')),s('_')),and(digit(sub(v('ep'),n(1))),and(lt(v('ep'),length(a('source'))),digit(add(v('ep'),n(1)))))),
      [g.change('ep',1)])]);
  }
  // object() allocates a fresh identity through the same instance table.
  after('bwr_occ1w25ty',[branch(and(eq(a('fn'),s('object')),eq(index('ClsName',s('object')),n(0))),[
    branch(gt(a('lo'),a('hi')),[g.add('InstCls',s('object')),...ret(g.len('InstCls'),'O')],[call('fail %s',s('TypeError: object() takes no arguments'))]),stop()])]);

  const guard=(id,test)=>g.plug(id,'CONDITION',[2,and(test,b[id].inputs.CONDITION[1])]);
  const extend=(id,test)=>g.plug(id,'CONDITION',[2,or(test,b[id].inputs.CONDITION[1])]);
  const finishEval=()=>[set('fnlimit',last('Expression depth entries')),g.del('Expression depth entries',s('last')),stop()];
  const atLo=i=>add(a('lo'),n(i)), atHi=i=>sub(a('hi'),n(i));
  const evCall=(lo,hi)=>call('evalCtx828 %s %s %s',lo,hi,n(0));
  // Alias calls must dispatch the bound class value, including when the
  // call occurs inside its own classmethod.
  after('bdataad_32ntwqp',[branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(atLo(1)),s('(')),and(eq(tok(a('hi')),s(')')),or(eq(tok(a('lo')),s('object')),gt(index('Names',tok(a('lo'))),n(0)))))),[
    call('lookup %s',tok(a('lo'))),
    branch(or(eq(item('Types',v('found')),s('C')),and(eq(v('found'),n(0)),eq(tok(a('lo')),s('object')))),[
      call('callEnd830 %s %s',atLo(1),a('hi')),
      branch(eq(v('scanEnd830'),a('hi')),[call(dispatch,tok(a('lo')),atLo(2),atHi(1),n(0)),...finishEval()])])])]);
  // A comma-delimited argument vector must be bound before construction.
  // The single-expression optimization interprets it as one tuple otherwise.
  after('bcontro_rfwwtcq4u',[branch(and(eq(v('p6d2'),n(0)),and(eq(kind(v('p6k2')),s('O')),eq(tok(v('p6k2')),s(',')))),[set('p6bd',n(1))])]);
  for (const [id,scan] of [['bcontro_mqunshbve','pk'],['bcontro_mqysueu88','pk'],
    ['bcontro_7031054j8','cpi'],['bcontro_70ahu25hz','cpi'],['bcontro_3m7np2j92','tqek'],['bcontro_3mcs4rw7h','tqek']]) {
    guard(id,eq(kind(v(scan)),s('O')));
  }
  // Reuse the normal lvalue writer for mixed name / subscript unpacking.
  extend('bcontro_7yqaeh1h',and(eq(kind(n(1)),s('I')),and(eq(tok(n(2)),s(',')),
    or(gt(index('Tok',s('[')),n(0)),gt(index('Tok',s('.')),n(0))))));
  const pathFlag=reg('Unpack has path target');
  first('detect path tuple assignment',[set(pathFlag,n(0))]);
  after('bcontro_7dc9at93',[branch(and(eq(kind(v('tuple path scan')),s('O')),eq(tok(v('tuple path scan')),s('['))),[set(pathFlag,n(1))]),
    branch(and(not(eq(kind(v('tuple path scan')),s('S'))),eq(tok(v('tuple path scan')),s('.'))),[set(pathFlag,n(1))])]);
  guard('bcontro_7lf063v2',eq(v(pathFlag),n(1)));
  const putTarget='bproced_3ouhu91c';
  g.body('bproced_3l1r32nn',[branch(eq(a('end'),a('lo')),[
    call('bind unpacked value %s %s %s %s',tok(a('lo')),v('ev'),v('evtype'),v('itemRef827'))],[putTarget]),'bcontro_42ndlhmy']);

  // Select the highest remaining counts in insertion order so ties remain stable.
  const order='Counter remaining rows', counts='Counter remaining counts';
  for(const list of [order,counts]) g.gen.addList('Interpreter',list,[]);
  const pos=reg('Counter sort position'), best=reg('Counter selected position'), out=reg('Counter ordered result'), limit=reg('Counter result limit');
  const rank='rank counter items %s %s';
  g.body(g.define(rank,['items','limit']),[
    g.clear(order),g.clear(counts),set(out,s('')),call('listlen %s',a('items')),set(pos,n(0)),
    g.repeat(v('ev'),[g.change(pos,1),g.add(order,v(pos)),call('listitem %s %s',a('items'),v(pos)),call('listitem %s %s',v('ev'),n(2)),g.add(counts,v('ev'))]),
    set(limit,a('limit')),branch(gt(v(limit),g.len(order)),[set(limit,g.len(order))]),
    g.repeat(v(limit),[set(best,n(1)),set(pos,n(1)),g.repeat(sub(g.len(order),n(1)),[g.change(pos,1),
      branch(gt(item(counts,v(pos)),item(counts,v(best))),[set(best,v(pos))])]),
      call('listitem %s %s',a('items'),item(order,v(best))),call('lesc %s',v('ev')),
      set(out,join(v(out),join(v('lsep'),join(s('T'),v('ev'))))),g.del(order,v(best)),g.del(counts,v(best))]),
    g.clear(order),g.clear(counts),...ret(v(out),'L')
  ]);
  first('ctMethod830 %s %s %s %s',[branch(eq(a('m'),s('most_common')),[
    branch(gt(a('lo'),a('hi')),[set(limit,n(1e9))],[evCall(a('lo'),a('hi')),
      branch(eq(v('evtype'),s('Z')),[set(limit,n(1e9))],[branch(and(eq(v('evtype'),s('N')),not(g.contains(v('ev'),s('.')))),[set(limit,v('ev'))],[call('fail %s',s('TypeError: an integer is required')),stop()])])]),
    call('dictitems %s',item('RefData826',item('CounterRefs830',index('CounterIds830',a('id'))))),call(rank,v('ev'),v(limit)),stop()])]);

  // Cache the token vectors of physical program rows. The parser freely edits
  // Tok/Kind, so each hit copies both vectors back. Only stable source rows
  // enter the cache. Rewritten rows use the original tokenizer until next RUN.
  const start='Lexed row start', size='Lexed row length', tokens='Lexed tokens', kinds='Lexed kinds';
  const lexCache=[start,size,tokens,kinds], cursor=reg('Lexed token offset');
  for (const name of lexCache) g.gen.addList('Interpreter',name,[]);
  after('bdatade_1283g0ce',lexCache.map(name=>g.clear(name)));
  for (const [id,line] of [['bdatare_mpl8dkcs','async source line'],['bdatare_bza1jaup',null],['bdatare_c9xn52v4',null]]) {
    after(id,[replace(start,line?v(line):a('line'),n(-1))]);
  }
  const lex='tokenize program row %s';
  const lexDef=g.define(lex,['row']);
  // Retarget only calls with a direct Src267 subscript. Synthetic text uses
  // the ordinary tokenizer, which also remains the authoritative cache miss.
  for (const [id,block] of Object.entries(b)) {
    if(block.opcode!=='procedures_call'||block.mutation.proccode!=='tokenize %s') continue;
    const source=b[Object.values(block.inputs)[0][1]];
    if(source?.opcode!=='data_itemoflist'||source.fields.LIST[0]!=='Src267') continue;
    const proto=b[b[lexDef].inputs.custom_block[1]].mutation;
    block.mutation={...block.mutation,proccode:lex,argumentids:proto.argumentids,warp:proto.warp};
    block.inputs={};g.plug(id,JSON.parse(proto.argumentids)[0],source.inputs.INDEX);
  }
  g.body(lexDef,[
    branch(or(not(eq(v('error'),s(''))),or(lt(a('row'),n(1)),gt(a('row'),g.len('Src267')))),[call('tokenize %s',item('Src267',a('row'))),stop()]),
    branch(gt(item(start,a('row')),n(0)),[g.clear('Tok'),g.clear('Kind'),set(cursor,item(start,a('row'))),
      g.repeat(item(size,a('row')),[g.add('Tok',item(tokens,v(cursor))),g.add('Kind',item(kinds,v(cursor))),g.change(cursor,1)]),stop()]),
    call('tokenize %s',item('Src267',a('row'))),
    branch(or(not(eq(v('error'),s(''))),or(lt(item(start,a('row')),n(0)),gt(add(g.len(tokens),g.len('Tok')),n(100000)))),[stop()]),
    g.repeat(sub(a('row'),g.len(start)),[g.add(start,n(0)),g.add(size,n(0))]),
    replace(start,a('row'),add(g.len(tokens),n(1))),replace(size,a('row'),g.len('Tok')),set(cursor,n(1)),
    g.repeat(g.len('Tok'),[g.add(tokens,tok(v(cursor))),g.add(kinds,kind(v(cursor))),g.change(cursor,1)])
  ]);

  // Include attributes overwritten in inherited rows in the metaclass namespace.
  g.plug('bdatase_2gi8s0boe','VALUE',n(1));
  guard('bcontro_2gskfqaui',or(eq(item('IAttrOwn',v('meta namespace index')),a('class')),not(lt(v('meta namespace index'),a('attr first')))));

  // Carry mutable elements by reference when building the result of a
  // comprehension, just as for an ordinary list literal.
  const packElement='pack comprehension item %s %s %s %s %s';
  g.body(g.define(packElement,['lo','hi','data','type','ref']),[
    branch(and(gt(a('ref'),n(0)),eq(item('RefData826',a('ref')),a('data'))),[
      set('ev',a('ref')),branch(eq(a('type'),s('D')),[set('evtype',s('&'))],[set('evtype',s('!'))])],
      [call('packRef827 %s %s %s %s',a('lo'),a('hi'),a('data'),a('type'))])]);
  after('bproced_arc9hfy0s',[branch(or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))),[
    call(packElement,a('lo'),a('be'),v('ev'),v('evtype'),v('valueRef827'))])]);

  // Consume real generators one item at a time. Looking up the length of
  // their internal handle made all() accept any nonempty generator.
  const streamType=()=>or(eq(v('gssrct'),s('G')),eq(v('gssrct'),s('Y')));
  extend('bcontro_vwtm9svzd',eq(v('gssrct'),s('Y')));
  const initIter='bproced_vwo8qqcpm',initParent=b[initIter].parent;
  g.sub(initParent,[branch(streamType(),[set('gsn',n(1))],[initIter,'bdatase_vwp8aglv9'])],'SUBSTACK2');
  const forStream='bcontro_vxy73kuzs';
  g.plug(forStream,'CONDITION',[2,or(or(not(eq(v('error'),s(''))),eq(v('gsdone'),n(1))),and(not(streamType()),gt(v('gsi'),v('gsn'))))]);
  const itemBranch='bcontro_vxbas0vca';
  g.sub(itemBranch,[branch(streamType(),[call('egSave764'),call('nextPull785 %s %s',v('gssrc'),v('gssrct')),call('egRestore764'),call('checkEnd827'),
    branch(eq(v('lazyEOF827'),n(1)),[set('gsdone',n(1))])],['bproced_vxa2e9lbj'])],'SUBSTACK2');
  const bindStream='bproced_vxc2b722j';
  g.body(itemBranch,[branch(and(eq(v('gsdone'),n(0)),eq(v('error'),s(''))),[bindStream,'bcontro_vxwnvr925']),'bdatach_vxxlz6w43']);
  // Preserve the boolean reduction across restoration of the loop variable.
  after('bcontro_vy3f9mz2k',save(['ev','evtype','evK']));
  after('bcontro_vyqz59sxh',restore(['ev','evtype','evK']));

  const fileKind='__MiniPyReadFile', mode='virtual file mode', pathName='virtual file path', row='virtual file index';
  const fileData='Virtual file contents',paths='Virtual file paths';
  const fail=message=>call('fail %s',s(message));
  const attr=(id,name)=>call('attrfind %s %s',id,s(name));
  const attrSet=(id,name,type,value)=>call('aset %s %s %s %s',id,s(name),s(type),value);
  const writing=x=>or(eq(x(),s('w')),eq(x(),s('wt')));
  const fileMode=()=>v(mode);
  const option='bcontro_988mapr1';
  guard(option,not(writing(()=>v('ev'))));
  after(option,[branch(eq(v('error'),s('')),[set(mode,v('ev'))])]);
  after('bproced_bq5mxh12',[branch(writing(fileMode),[
    branch(eq(v(row),n(0)),[g.add(paths,v(pathName)),g.add(fileData,s('')),set(row,g.len(paths))],[replace(fileData,v(row),s(''))])])]);
  after('bproced_c0vik0uw',[attrSet(g.len('InstCls'),'mode','S',v(mode)),attrSet(g.len('InstCls'),'name','S',v(pathName))]);
  const text=reg('File write text'), linePos=reg('File line offset'), lineData=reg('File unread text');
  const checkOpen=()=>[attr(a('id'),'closed'),branch(gt(v('ev'),n(0)),[fail('ValueError: I/O operation on closed file.'),stop()])];
  const writeFile='write virtual text %s %s';
  g.body(g.define(writeFile,['id','text']),[
    attr(a('id'),'name'),call('virtual file find %s',item('IAttrVal',v('ev'))),
    branch(gt(v(row),n(0)),[replace(fileData,v(row),join(item(fileData,v(row)),a('text')))]),
    ...ret(length(a('text')),'N')]);
  const readLine='read next virtual file line %s';
  g.body(g.define(readLine,['id']),[...checkOpen(),attr(a('id'),'mode'),
    branch(writing(()=>item('IAttrVal',v('ev'))),[fail('UnsupportedOperation: not readable'),stop()]),
    attr(a('id'),'data'),set(lineData,item('IAttrVal',v('ev'))),
    branch(eq(length(v(lineData)),n(0)),[call('genStop782 %s %s',n(0),n(0)),stop()]),
    set(linePos,n(1)),until(or(eq(letter(v(linePos),v(lineData)),s('\n')),not(lt(v(linePos),length(v(lineData))))),[g.change(linePos,1)]),
    call('substr %s %s %s',v(lineData),n(1),v(linePos)),g.add('VStack',v('ev')),call('substr %s %s %s',v(lineData),add(v(linePos),n(1)),length(v(lineData))),
    attrSet(a('id'),'data','S',v('ev')),...ret(last('VStack'),'S'),g.del('VStack',s('last'))]);
  first('asIter830 %s %s %s',[branch(and(eq(a('type'),s('O')),eq(item('InstCls',a('val')),s(fileKind))),[call('lazyNew827 %s %s',s('file lines'),a('val')),stop()])]);
  first('lazyPull827 %s',[branch(eq(item('LazyMode827',a('row')),s('file lines')),[call(readLine,item('LazyData827',a('row'))),stop()])]);
  first('virtual file method %s %s %s %s',[branch(eq(a('method'),s('write')),[evCall(a('lo'),a('hi')),branch(not(eq(v('error'),s(''))),[stop()]),
    branch(not(eq(v('evtype'),s('S'))),[fail('TypeError: write() argument must be str'),stop()]),set(text,v('ev')),...checkOpen(),attr(a('id'),'mode'),
    branch(not(writing(()=>item('IAttrVal',v('ev')))),[fail('UnsupportedOperation: not writable'),stop()]),call(writeFile,a('id'),v(text)),stop()]),
    branch(eq(a('method'),s('read')),[attr(a('id'),'mode'),branch(writing(()=>item('IAttrVal',v('ev'))),[fail('UnsupportedOperation: not readable'),stop()])])]);
  after('bcontro_i5w1802e',[branch(and(eq(item('ModC',index('ModS',tok(a('lo')))),s('os')),and(eq(tok(atLo(1)),s('.')),and(eq(tok(atLo(2)),s('remove')),eq(tok(atLo(3)),s('('))))),[
    call('callEnd830 %s %s',atLo(3),a('hi')),branch(eq(v('scanEnd830'),a('hi')),[evCall(atLo(4),atHi(1)),branch(eq(v('error'),s('')),[
      call('virtual file find %s',v('ev')),branch(gt(v(row),n(0)),[g.del(paths,v(row)),g.del(fileData,v(row)),...ret(s(''),'Z')],[
      call('reprval %s %s',v('ev'),s('S')),call('fail %s',join(s('FileNotFoundError: [Errno 2] No such file or directory: '),v('ev')))])]),...finishEval()])])]);

  // Blank source rows can be the last executable step before a finally
  // boundary. Resolve the saved return on that edge as on an ordinary line.
  after('bdatach_168zkz4fs',[branch(and(gt(g.len('FinEnd'),n(0)),and(eq(last('FinC'),v('cdepth')),not(lt(v('pc'),last('FinEnd'))))),[call('trycatch')])]);
  const whitespace=' \t\n\x85\xa0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000';
  for(const id of ['bcontro_gkkomlt17','bcontro_gkziz096e']) {
    const condition=b[b[id].inputs.CONDITION[1]], negative=b[condition.inputs.OPERAND2[1]];
    g.plug(negative.inputs.OPERAND[1],'STRING1',s(whitespace));
  }
  after('bdatade_1zx3g6291',[branch(and(eq(v('error'),s('')),not(eq(v('evtype'),a('lefttype')))),[...ret(eq(a('op'),s('isnot')),'B'),stop()])]);
  guard('bcontro_20btegkld',or(eq(v('evtype'),s('L')),eq(v('evtype'),s('D'))));

  // Store a typed handle only when the name resolver returned an intrinsic.
  // Ordinary user strings retain their string tag regardless of their text.
  const intrinsic='ƒ';
  after('bdatade_47c6c32l2',[branch(and(and(eq(a('b'),add(v('dgcp'),n(1))),eq(kind(a('b')),s('I'))),and(eq(v('builtin827'),n(1)),
    eq(v('dga'),join(s('<built-in function '),join(tok(a('b')),s('>')))))),[set('dgb',s(intrinsic))])]);
  const argv='invoke intrinsic arguments %s %s', argIndex=reg('Intrinsic argument index');
  const tmpName=()=>join(s('@builtin:'),join(g.len('EG764Len'),join(s(':'),v(argIndex))));
  const builtinDef=g.define('intrinsic call %s %s %s %s',['fn','lo','hi','fast']);
  g.body(g.define(argv,['name','items']),[
    call('egSave764'),g.add('Tok',a('name')),g.add('Kind',s('I')),g.add('Tok',s('(')),g.add('Kind',s('O')),
    call('listlen %s',a('items')),set(argIndex,n(0)),
    g.repeat(v('ev'),[g.change(argIndex,1),branch(gt(v(argIndex),n(1)),[g.add('Tok',s(',')),g.add('Kind',s('O'))]),
      call('listitem %s %s',a('items'),v(argIndex)),call('assign %s %s %s',tmpName(),v('ev'),v('evtype')),g.add('Tok',tmpName()),g.add('Kind',s('I'))]),
    g.add('Tok',s(')')),g.add('Kind',s('O')),set('count',g.len('Tok')),
    ...save([argIndex]),call('intrinsic call %s %s %s %s',a('name'),n(3),sub(g.len('Tok'),n(1)),n(0)),...restore([argIndex]),
    ...save(['ev','evtype','evK']),g.repeat(v(argIndex),[call('egDrop764 %s',tmpName()),g.change(argIndex,-1)]),...restore(['ev','evtype','evK']),call('egRestore764')]);
  // Share the builtin implementation, bypassing ordinary (shadowable) names.
  const builtinBody='bwr_ofh38ytwe', beforeBuiltin=b[builtinBody].parent;
  g.body(builtinDef,g.chain(builtinBody));
  g.body(beforeBuiltin,[call('intrinsic call %s %s %s %s',a('fn'),a('lo'),a('hi'),a('fast'))]);
  first('invoke callable value %s %s %s %s',[branch(eq(a('type'),s(intrinsic)),[
    call('ex232args %s %s',a('lo'),a('hi')),branch(eq(v('error'),s('')),[g.add('VStack',v('ev')),
      call('substr %s %s %s',a('value'),n(20),sub(length(a('value')),n(1))),call(argv,v('ev'),last('VStack')),g.del('VStack',s('last'))]),stop()])]);

  // Path instances operate on the same virtual filesystem as open() and os.remove().
  // Python-level methods share the ordinary object and string implementations.
  const pathClass='_MiniPyPath12', pathPrep='prepare virtual pathlib', firstPath=reg('Path class header');
  const pathSource=`class _MiniPyPath12:
    def __init__(self, path="."):
        raw = str(path)
        while raw.startswith("./"):
            raw = raw[2:]
        self.path = raw.rstrip("/") or ("/" if raw.startswith("/") else ".")
        self.name = self.path.split("/")[-1] if self.path != "." else ""
        pos = self.name.rfind(".")
        self.suffix = self.name[pos:] if pos > 0 else ""
    def __str__(self):
        return self.path
    def __lt__(self, other):
        return self.path < other.path
    def with_name(self, name):
        if not self.name or not name or "/" in name or name == ".":
            raise ValueError("Invalid name")
        return _MiniPyPath12(self.path[:-len(self.name)] + name)
    def rename(self, dest):
        target = _MiniPyPath12(str(dest))
        self._rename_virtual(target.path)
        return target
    def _matches(self, name, pattern):
        i, j, star, mark = 0, 0, -1, 0
        while i < len(name):
            if j < len(pattern) and (pattern[j] == "?" or pattern[j] == name[i]):
                i += 1
                j += 1
            elif j < len(pattern) and pattern[j] == "*":
                star = j
                mark = i
                j += 1
            elif star >= 0:
                mark += 1
                i = mark
                j = star + 1
            else:
                return False
        while j < len(pattern) and pattern[j] == "*":
            j += 1
        return j == len(pattern)
    def glob(self, pattern):
        if not pattern or "/" in pattern or "[" in pattern:
            raise ValueError("expected a single-component glob using *, ? or literal characters")
        files = self._virtual_entries()
        prefix = "" if self.path == "." else self.path.rstrip("/") + "/"
        out = []
        for entry in files:
            if entry.startswith(prefix):
                name = entry[len(prefix):]
                if name and "/" not in name and self._matches(name, pattern):
                    out.append(_MiniPyPath12(entry))
        return out`.split('\n');
  g.body(g.define(pathPrep),[
    branch(gt(index('ClsName',s(pathClass)),n(0)),[stop()]),
    ...save(nestingRegs),call('egSave764'),set(firstPath,add(g.len('Src267'),n(1))),
    ...pathSource.map(line=>g.add('Src267',s(line))),call('prepare'),set('pc',v(firstPath)),
    call(lex,v('pc')),set('count',g.len('Tok')),call(suite),call('egRestore764'),...restore(nestingRegs)]);
  // The from-import handler already maps imported names. Bind Path and its alias
  // to a real class instead of depending on spelling at the call site.
  guard('bcontro_8ey3lj29m',not(eq(tok(n(2)),s('pathlib'))));
  after('bdataad_xbp4ydku0',[branch(eq(tok(n(2)),s('pathlib')),[
    branch(not(eq(tok(v('mfk')),s('Path'))),[call('fail %s',join(s('ImportError: cannot import name '),tok(v('mfk')))),stop()]),
    call(pathPrep),branch(eq(tok(add(v('mfk'),n(1))),s('as')),[g.change('mfk',2)]),
    call('assign %s %s %s',tok(v('mfk')),s(pathClass),s('C'))])]);
  const pathScan=reg('Path directory entry'),pathItems=reg('Path directory listing'),pathDest=reg('Path rename destination'),pathSrc=reg('Path rename source');
  first('callmeth %s %s %s %s',[branch(eq(item('InstCls',a('inst')),s(pathClass)),[
    branch(eq(a('meth'),s('_virtual_entries')),[set(pathScan,n(0)),set(pathItems,s('')),
      g.repeat(g.len(paths),[g.change(pathScan,1),call('lesc %s',item(paths,v(pathScan))),
        set(pathItems,join(v(pathItems),join(v('lsep'),join(s('S'),v('ev')))))]),...ret(v(pathItems),'L'),stop()]),
    branch(eq(a('meth'),s('_rename_virtual')),[evCall(a('lo'),a('hi')),branch(not(eq(v('error'),s(''))),[stop()]),set(pathDest,v('ev')),
      attr(a('inst'),'path'),set(pathSrc,item('IAttrVal',v('ev'))),call('virtual file find %s',v(pathSrc)),
      branch(eq(v(row),n(0)),[fail('FileNotFoundError: source file does not exist'),stop()]),
      call('nameEq776 %s %s',v(pathSrc),v(pathDest)),branch(eq(v('cs776ok'),n(0)),[
        call('virtual file find %s',v(pathDest)),branch(gt(v(row),n(0)),[g.del(paths,v(row)),g.del(fileData,v(row))]),
        call('virtual file find %s',v(pathSrc)),replace(paths,v(row),v(pathDest))]),...ret(s(''),'Z'),stop()])])]);

  // Repeated objects already share instance IDs. Rebinding one list slot
  // must never propagate its replacement to the other slots.
  guard('bcontro_tsxzl15cq',not(eq(letter(n(2),v('ev')),s('O'))));
  first('tname',[branch(eq(v('p6t'),s(intrinsic)),[set('p6msg',s('builtin_function_or_method')),stop()])]);

  // Argument evaluation has already pushed the callee. Look up references in
  // the requested caller frame, including its active comprehension target.
  const ownerCheck=b[b.bcontro_dk3jksst.inputs.CONDITION[1]].inputs.OPERAND2[1];
  g.plug(ownerCheck,'OPERAND2',g.rep(add(n(0),item('FrGen',a('depth')))));
  const touched='bproced_1ocrd5mhj';
  const rowOwner=()=>tok(add(v('cqq'),n(1)));
  after(touched,[branch(or(eq(v('cvt'),s('D')),eq(v('cvt'),s('L'))),[
    branch(and(gt(v('itemRef827'),n(0)),eq(item('RefData826',v('itemRef827')),v('cvv'))),[
      call('bindRef827 %s %s',rowOwner(),v('itemRef827'))],[
      call('refGet826 %s %s %s',s(''),v('cvv'),g.len('FrGen')),call('bindRef827 %s %s',rowOwner(),v('rId826'))])])]);
  extend('bcontro_14qs3xr3p',eq(v('evtype'),s(intrinsic)));
  const typeBranch='bwr_p460cc8o9';
  g.sub(typeBranch,[branch(eq(v('evtype'),s(intrinsic)),[...ret(s("<class 'builtin_function_or_method'>"),'S'),set('pending',n(1)),stop()]),...g.chain(b[typeBranch].inputs.SUBSTACK[1])]);

  return { removed: sweep(g.t) };
}};
