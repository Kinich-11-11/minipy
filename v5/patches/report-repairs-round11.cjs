'use strict';
const assert = require('node:assert/strict');
const { Graph, sweep } = require('../graph.cjs');

module.exports = { id: 'report-repairs-round11', apply(project) {
  const g = new Graph(project, 'report-repairs-round11'), b = g.b;
  const v = x => g.v(x), a = x => g.arg(x), s = x => g.text(x), n = x => g.num(x);
  const eq = (x,y) => g.op('equals',x,y), and = (x,y) => g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const tok = i => g.item('Tok',i), kind = i => g.item('Kind',i);
  const stop = () => g.block('control_stop',{},{STOP_OPTION:['this script',null]});
  function before(id, seq) {
    const parent = b[id].parent, ids = [...seq, ...g.chain(id)];
    if (b[parent].next === id) g.body(parent, ids);
    else { const slot = Object.keys(b[parent].inputs).find(k => b[parent].inputs[k][1] === id); assert(slot); g.sub(parent, ids, slot); }
  }
  const after = (id, seq) => g.body(id, [...seq,...g.entries(id)]);
  function guard(id, test) { g.plug(id,'CONDITION',[2,and(test,b[id].inputs.CONDITION[1])]); }

  // Only a chain assignment duplicates its RHS. A comma selects distinct tuple elements.
  for (const id of ['bcontro_4wnknr612','v5:Interpreter:424']) guard(id,eq(tok(n(2)),s('=')));

  const add = (x,y) => g.op('add',x,y), sub = (x,y) => g.op('subtract',x,y), gt = (x,y) => g.op('gt',x,y);
  const or = (x,y) => g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const not = x => g.block('operator_not',{OPERAND:[2,x]});
  const last = list => g.item(list,s('last'));
  const restore = regs => regs.slice().reverse().flatMap(x=>[g.set(x,last('VStack')),g.del('VStack',s('last'))]);
  // Capture target names in a procedure argument before evaluating *any* RHS.
  // tuplelit already preserves reference identity per element; unpackto uses
  // those references, rather than copying a value or aliasing equal literals.
  const tuple='bind parallel expressions %s %s %s';
  g.body(g.define(tuple,['names','lo','hi']),[
    g.call('tuplelit %s %s',a('lo'),a('hi')),
    g.branch(eq(v('error'),s('')),[g.call('unpackto %s %s',a('names'),v('ev'))]),
  ]);
  for (const id of ['bdatase_5u8wdwso','v5:Interpreter:369']) {
    const prev = b[id].parent; assert.equal(b[prev].next,id);
    g.body(prev,[g.call(tuple,v('augnames'),add(a('eqi'),n(1)),v('count')),stop()]);
  }
  // Drop all of the old target's aliases, not those of its new RHS (the
  // latter is already captured by the binding's procedure arguments).
  const bind = g.proc('bind unpacked value %s %s %s %s');
  const old = g.entries(bind); g.body(bind,[g.call('aldrop %s',a('name')),g.call('pbreak %s',a('name')),...old.slice(old.indexOf('bproced_158g5t367')+1)]);

  // Legacy writeback paths exist for mutable containers only. Replaying an
  // index just to register a scalar result runs side effects (e.g. pop()) twice.
  // A container with an exported reference is already linked at indexget.
  const trackPath = 'Needs legacy path writeback'; g.gen.addVar('Interpreter',trackPath,0);
  before('bproced_ic4hbvjvy',[g.set(trackPath,and(or(or(eq(v('evtype'),s('D')),eq(v('evtype'),s('L'))),eq(v('evtype'),s('E'))),not(gt(v('valueRef827'),n(0)))))]);
  guard('bcontro_icbi3pd5y',eq(v(trackPath),s('true')));
  // join must consume the whole iterable. Its sole genexpr is one argument,
  // including commas in its target. Evaluate the comprehension in the original
  // token range (no synthetic source), then use the normal join type checks.
  for (const [start, convert] of [
    ['bcontro_2hticnp3k','bproced_r8an3m43n'], ['v5:Interpreter:751','v5:Interpreter:1032'],
  ]) {
    const head = b[start].inputs.SUBSTACK[1], fallback = g.chain(head);
    const lo = () => add(a('lo'),n(4)), hi = () => sub(a('hi'),n(1));
    const gen = 'generator argument detected';
    g.sub(start,[g.set(gen,n(0)),g.branch(eq(v('lmeth'),s('join')),[g.call('generator argument scan %s %s',lo(),hi())]),
      g.branch(gt(v(gen),n(1)),[g.call('csave'),g.call('complist %s %s',lo(),hi()),g.call('crestore'),
        g.set('sma1',v('ev')),g.set('smt1',v('evtype')),g.set('mcut',n(0)),g.set('mcut2',n(0)),g.set('smarg',n(1))],fallback)]);
    // Consuming a generator can recursively run other string methods. Keep
    // dispatch and receiver private until the outer join finishes consuming it.
    const regs = ['smrec','smmeth','mcut','mcut2','smarg'];
    before(convert,regs.map(x=>g.add('VStack',v(x))));
    after(convert,restore(regs));
  }
  // Comprehensions use the same __iter__ protocol as list(obj).
  before('bdatase_awpixhnqp',[g.branch(eq(v('evtype'),s('O')),[g.call('csave'),g.call('material830'),g.call('crestore'),g.branch(g.block('operator_not',{OPERAND:[2,eq(v('error'),s(''))]}),[stop()])])]);
  // The expression-level tuple pre-scan must stop at a generator clause:
  // commas to its right are not tuple separators. Quoted brackets do not nest.
  for (const id of ['bcontro_mt2l15br6','bcontro_mt6klepcl']) guard(id,eq(kind(v('tc2i')),s('O')));
  before('bdatach_mthay9o2l',[g.branch(and(eq(v('tc2d'),n(0)),and(eq(kind(v('tc2i')),s('I')),eq(tok(v('tc2i')),s('for')))),[g.set('tc2i',a('hi'))])]);

  // Do not re-dispatch `if "=" in line:` as an assignment after conditional().
  for(const id of ['Xv,cuWTQ6Nig_hZTchGj','bcontro_9idg1jdu']) guard(id,eq(kind(n(2)),s('O')));
  guard('bcontro_9idg1jdu',eq(kind(n(4)),s('O')));
  const single='Xv,cuWTQ6Nig_hZTchGj';
  // Its original negative lookahead at position 4 must also distinguish strings.
  const original=b[b[single].inputs.CONDITION[1]].inputs.OPERAND2[1], fourth=b[original].inputs.OPERAND2[1];
  g.plug(original,'OPERAND2',[2,or(eq(kind(n(4)),s('S')),fourth)]);
  // The starred-argument shortcut must own the entire call, not swallow
  // the trailing operator and the next call in f(*a) - f(*b).
  const star = 'bcontro_gelhc4mx4';
  g.sub(star,[g.call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),
    g.branch(eq(v('scanEnd830'),a('hi')),g.chain(b[star].inputs.SUBSTACK[1]))]);

  // Recognize := as one operator. Bind after evaluating the whole RHS and
  // return that same typed value. This is below tuple precedence.
  const pair='Y)U.g|x)p^y_B;8Y%[EN';
  g.plug(pair,'CONDITION',[2,or(and(eq(v('ec'),s(':')),eq(v('en'),s('='))),b[pair].inputs.CONDITION[1])]);
  const finishEval=()=>[g.set('fnlimit',last('Expression depth entries')),g.del('Expression depth entries',s('last')),stop()];
  const walrus='bind expression result %s %s %s %s %s';
  const wr='Expression result reference'; g.gen.addVar('Interpreter',wr,0);
  g.body(g.define(walrus,['name','value','type','lo','hi']),[
    g.set(wr,n(0)),g.branch(or(eq(a('type'),s('L')),eq(a('type'),s('D'))),[
      g.branch(and(eq(a('lo'),a('hi')),eq(kind(a('lo')),s('I'))),[
        g.call('refGet826 %s %s %s',tok(a('lo')),a('value'),g.len('FrGen')),g.set(wr,v('rId826')),g.call('bindRef827 %s %s',tok(a('lo')),v(wr))
      ],[g.branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(a('hi')),s(']')),gt(v('valueRef827'),n(0)))),[g.set(wr,v('valueRef827'))],[
        g.call('refGet826 %s %s %s',s(''),a('value'),g.len('FrGen')),g.set(wr,v('rId826'))])])]),
    g.call('bind unpacked value %s %s %s %s',a('name'),a('value'),a('type'),v(wr)),g.set('ev',a('value')),g.set('evtype',a('type')),g.set('evK',s('')),g.set('valueRef827',v(wr))]);
  after('bcontro_mtt2tq3z3',[g.branch(and(eq(kind(a('lo')),s('I')),and(eq(kind(add(a('lo'),n(1))),s('O')),eq(tok(add(a('lo'),n(1))),s(':=')))),[
    g.call('evalCtx828 %s %s %s',add(a('lo'),n(2)),a('hi'),n(0)),g.branch(eq(v('error'),s('')),[g.call(walrus,tok(a('lo')),v('ev'),v('evtype'),add(a('lo'),n(2)),a('hi'))]),...finishEval()])]);
  // lcmp calls listlen on tuple/list elements. Freeze the outer iteration
  // count before comparing, rather than reading listlen's scratch register.
  const extrema=b['bwr_p9cwftw3u']; assert.equal(extrema.opcode,'control_repeat_until');
  extrema.opcode='control_repeat'; delete extrema.inputs.CONDITION;
  g.plug('bwr_p9cwftw3u','TIMES',g.rep(sub(v('ln'),n(1))));

  // Save each destructured comprehension name once per frame. The old
  // comprehension cleanup only knew about its first target. Keep the old
  // binding (or its absence) separate from nested comprehension frames.
  const prefix='Tuple scope ', cols=['frame','name','value','type','ref'].map(x=>prefix+x);
  for(const col of cols){ g.gen.addList('Interpreter',col,[]); after('IVYA[Yk.LVZTKW|OE`[p',[g.clear(col)]); }
  const until=(test,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,test]});g.sub(id,body);return id;};
  const at='Tuple scope index', nm='Tuple scope token'; for(const x of [at,nm])g.gen.addVar('Interpreter',x,0);
  const scope=()=>last('CompFrame827');
  const remember='remember comprehension name %s';
  g.body(g.define(remember,['name']),[g.set(at,g.len(cols[0])),
    until(or(not(gt(v(at),n(0))),not(eq(g.item(cols[0],v(at)),scope()))),[
      g.call('nameEq776 %s %s',g.item(cols[1],v(at)),a('name')),g.branch(eq(v('cs776ok'),n(1)),[stop()]),g.change(at,-1)]),
    g.call('lookup %s',a('name')),g.add(cols[0],scope()),g.add(cols[1],a('name')),
    g.add(cols[2],g.item('Values',v('found'))),g.add(cols[3],g.item('Types',v('found'))),
    g.call('refFind826 %s %s',a('name'),g.len('FrGen')),g.add(cols[4],v('rId826')),
  ]);
  // Bind comprehension targets under their frame's reference keys. Do not
  // call aldrop on the shadowed user name: that destroys unrelated aliases.
  const row='bind comprehension row %s %s %s', idx='Tuple scope element';g.gen.addVar('Interpreter',idx,0);
  const eachName=body=>[g.set(nm,a('lo')),until(gt(v(nm),a('hi')),[g.branch(eq(kind(v(nm)),s('I')),body),g.change(nm,1)])];
  const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
  const leaf='bind scoped tuple element %s %s %s %s';
  g.body(g.define(leaf,['name','val','type','ref']),[
    g.call('compWrite827 %s %s %s',a('name'),a('val'),a('type')),
    g.call('refFind826 %s %s',a('name'),g.len('FrGen')),
    g.branch(gt(v('rRow826'),n(0)),[g.del('RefKeys826',v('rRow826')),g.del('RefIds826',v('rRow826'))]),
    g.branch(gt(a('ref'),n(0)),[g.call('bindRef827 %s %s',a('name'),a('ref'))]),
    g.call('assign %s %s %s',a('name'),a('val'),a('type'))]);
  const mismatch=msg=>g.call('fail %s',join(join(join(join(s(msg),v(idx)),s(', got ')),v('ev')),s(')')));
  g.body(g.define(row,['lo','hi','data']),[g.set(idx,n(0)),...eachName([g.change(idx,1)]),g.call('listlen %s',a('data')),
    g.branch(not(eq(v('ev'),v(idx))),[g.branch(gt(v('ev'),v(idx)),[mismatch('ValueError: too many values to unpack (expected ')],[mismatch('ValueError: not enough values to unpack (expected ')]),stop()]),
    g.set(idx,n(1)),...eachName([g.call(remember,tok(v(nm))),g.call('listitem %s %s',a('data'),v(idx)),
      g.call(leaf,tok(v(nm)),v('ev'),v('evtype'),v('itemRef827')),g.change(idx,1)])]);
  const bindRow='unpack comprehension iterable %s %s %s %s';
  g.body(g.define(bindRow,['lo','hi','value','type']),[
    g.branch(or(eq(a('type'),s('L')),eq(a('type'),s('T'))),[g.call(row,a('lo'),a('hi'),a('value')),stop()]),
    g.set('ev',a('value')),g.set('evtype',a('type')),g.call('csave'),g.call('material830'),g.call('crestore'),
    g.branch(not(eq(v('error'),s(''))),[stop()]),
    g.branch(not(eq(v('evtype'),s('L'))),[g.set('p6v',v('ev')),g.set('p6t',v('evtype')),g.call('tname'),g.call('fail %s',join(join(s('TypeError: cannot unpack non-iterable '),v('p6msg')),s(' object'))),stop()]),
    g.call(row,a('lo'),a('hi'),v('ev'))]);
  for(const id of ['bproced_mdo78v95x','bproced_mdgiuhhia','bproced_md8ok4h0p','bproced_21h7fuz4i']){
    const parent=b[id].parent,slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);
    g.sub(parent,[g.call(bindRow,add(v('cqq'),n(1)),sub(v('cin'),n(1)),v('cvv'),v('cvt')),g.branch(not(eq(v('error'),s(''))),[stop()])],slot);
  }
  const restoreNames='restore comprehension names %s';
  g.body(g.define(restoreNames,['frame']),[until(or(eq(g.len(cols[0]),n(0)),not(eq(last(cols[0]),a('frame')))),[
    g.branch(eq(last(cols[3]),s('')),[g.call('egDrop764 %s',last(cols[1]))],[
      g.branch(gt(last(cols[4]),n(0)),[g.call('bindRef827 %s %s',last(cols[1]),last(cols[4]))]),
      g.call('assign %s %s %s',last(cols[1]),last(cols[2]),last(cols[3]))]),...cols.map(c=>g.del(c,s('last')))])]);
  for(const [pop,cleanup] of [['bdatade_1mtwmoldp','bcontro_b1t5iy6cl'],['bdatade_1mwmagb4z','bcontro_b3xc16a13']]){
    before(pop,[g.add('VStack',scope())]); after(cleanup,[g.call(restoreNames,last('VStack')),g.del('VStack',s('last'))]);
  }
  return { removed: sweep(g.t) };
}};
