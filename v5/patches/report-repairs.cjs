'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs',after:[],writes:['loop.reference-binding','method.integer','call.argument-kinds','constructor.keyword','comprehension.result-reference','assignment.path-tuples','methods.receiver-writeback','fstring.tokens','dict.setdefault-reference'],apply(p){
  const g=new Graph(p,'report-repairs'),b=g.b;
  const eq=(a,c)=>g.op('equals',a,c),gt=(a,c)=>g.op('gt',a,c),lt=(a,c)=>g.op('lt',a,c),
    and=(a,c)=>g.block('operator_and',{OPERAND1:[2,a],OPERAND2:[2,c]}),or=(a,c)=>g.block('operator_or',{OPERAND1:[2,a],OPERAND2:[2,c]}),not=a=>g.block('operator_not',{OPERAND:[2,a]}),
    stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]}),
    until=(test,body)=>{const x=g.block('control_repeat_until',{CONDITION:[2,test]});g.sub(x,body);return x;},
    floor=x=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:['floor',null]});
  const bind='bind iteration value %s %s %s %s';
  g.body(g.define(bind,['name','data','kind','ref']),[
    g.call('aldrop %s',g.arg('name')),
    g.call('pbreak %s',g.arg('name')),
    g.call('assign %s %s %s',g.arg('name'),g.arg('data'),g.arg('kind')),
    g.branch(g.op('gt',g.arg('ref'),g.num(0)),[g.call('bindRef827 %s %s',g.arg('name'),g.arg('ref'))]),
  ]);
  // Read the reference captured by listitem before assign/formatting can clobber it.
  for(const [id,make] of [['bproced_16ti75ves',()=>[g.v('name'),g.v('ev'),g.v('evtype'),g.v('itemRef827')]],['bproced_75ltqgirp',()=>[g.item('LoopName',g.v('lc')),g.v('ev'),g.v('evtype'),g.v('itemRef827')]]]){
    assert.equal(b[id].mutation.proccode,'assign %s %s %s');
    const parent=b[id].parent,tail=b[id].next,call=g.call(bind,...make());
    if(b[parent].next===id)g.body(parent,[call,...g.chain(tail)]);
    else {const slot=Object.keys(b[parent].inputs).find(s=>b[parent].inputs[s][1]===id);assert(slot);g.sub(parent,[call,...g.chain(tail)],slot);}
  }
  // The plain-name receiver takes another method-dispatch route than the
  // older compound-expression bit_length special case. Share its semantics.
  const intMethod='integer bit length %s';
  g.body(g.define(intMethod,['value']),[
    g.set('zbl',g.arg('value')),
    g.branch(lt(g.v('zbl'),g.num(0)),[g.set('zbl',g.op('multiply',g.v('zbl'),g.num(-1)))]),
    g.set('zbits',g.num(0)),
    until(lt(g.v('zbl'),g.num(1)),[g.set('zbl',floor(g.op('divide',g.v('zbl'),g.num(2)))),g.change('zbits',1)]),
    g.set('ev',g.v('zbits')),g.set('evtype',g.text('N')),g.set('evK',g.text('')),
  ]);
  for(const id of ['bcontro_1aaal3ess','v5:Interpreter:638']){
    const receiver=()=>and(eq(g.v('xb'),g.text('N')),eq(g.item('Tok',g.op('add',g.arg('lo'),g.num(2))),g.text('bit_length')));
    const call=g.branch(and(receiver(),not(g.block('operator_contains',{STRING1:g.rep(g.v('xa')),STRING2:g.text('.')}))),[
      g.branch(gt(g.arg('hi'),g.op('add',g.arg('lo'),g.num(4))),[g.call('fail %s',g.text('TypeError: int.bit_length() takes no arguments')),stop()]),
      g.call(intMethod,g.v('xa')),stop(),
    ]);
    const parent=b[id].parent;assert.equal(b[parent].next,id);g.body(parent,[call,...g.chain(id)]);
  }
  // Quoted '*' and '**' are ordinary values, never unpacking operators.
  for(const id of ['bcontro_gd6unuse2','bcontro_gd55qxhmu']){
    const old=b[id].inputs.CONDITION[1];
    g.plug(id,'CONDITION',[2,and(not(eq(g.item('Kind',g.v('fplo')),g.text('S'))),old)]);
  }
  // A keyword-bearing constructor must use the normal argument binder; a
  // single keyword expression is not a single positional value.
  const ctor='bwr_oe1iqavk1',old=b[ctor].inputs.CONDITION[1];
  g.plug(ctor,'CONDITION',[2,and(eq(g.v('p6bd'),g.num(0)),old)]);
  // Child expression references aren't references to the newly constructed
  // result. In particular, row[:] in a comprehension produces a fresh row.
  for(const name of ['complist %s %s','complistD %s %s']){
    const last=g.entries(g.proc(name)).at(-1);
    g.body(last,[g.set('valueRef827',g.num(0)),g.set('itemRef827',g.num(0))]);
  }
  // A tuple of attribute/index targets needs a complete RHS snapshot before
  // any target is mutated. Reuse the existing tuple encoder and path setter.
  const ti='tuple path scan',td='tuple path depth',te='tuple path equals',tn='tuple path count',tc='tuple path comma';
  for(const n of [ti,td,te,tn,tc])g.gen.addVar('Interpreter',n,0);
  const tok=()=>g.item('Tok',g.v(ti)), nonString=()=>not(eq(g.item('Kind',g.v(ti)),g.text('S'))),
    bracket=()=>[g.branch(g.contains(g.text('([{'),tok()),[g.change(td,1)]),g.branch(g.contains(g.text(')]}'),tok()),[g.change(td,-1)])];
  const assignTarget='assign path tuple target %s %s %s %s %s',nextTarget='assign path tuple next %s %s %s %s',rhs='assign path tuple rhs %s %s %s';
  const tDef=g.define(assignTarget,['lo','end','eq','data','row']), nDef=g.define(nextTarget,['lo','eq','data','row']);
  g.body(tDef,[
    g.call('listitem %s %s',g.arg('data'),g.arg('row')),
    g.call('pathset %s %s %s %s',g.arg('lo'),g.arg('end'),g.v('evtype'),g.v('ev')),
    g.branch(and(eq(g.v('error'),g.text('')),lt(g.op('add',g.arg('end'),g.num(1)),g.arg('eq'))),[
      g.call(nextTarget,g.op('add',g.arg('end'),g.num(2)),g.arg('eq'),g.arg('data'),g.op('add',g.arg('row'),g.num(1))),
    ]),
  ]);
  g.body(nDef,[
    g.set(ti,g.arg('lo')),g.set(td,g.num(0)),g.set(tc,g.arg('eq')),
    until(or(not(lt(g.v(ti),g.arg('eq'))),lt(g.v(tc),g.arg('eq'))),[
      g.branch(nonString(),[...bracket(),g.branch(and(eq(g.v(td),g.num(0)),eq(tok(),g.text(','))),[g.set(tc,g.v(ti))])]),
      g.change(ti,1),
    ]),
    g.call(assignTarget,g.arg('lo'),g.op('subtract',g.v(tc),g.num(1)),g.arg('eq'),g.arg('data'),g.arg('row')),
  ]);
  g.body(g.define(rhs,['eq','hi','targets']),[
    g.call('hascomma %s %s',g.op('add',g.arg('eq'),g.num(1)),g.arg('hi')),
    g.branch(eq(g.v('tqhcm'),g.num(1)),[
      g.call('tuplelit %s %s',g.op('add',g.arg('eq'),g.num(1)),g.arg('hi')),
    ],[g.call('evalCtx828 %s %s %s',g.op('add',g.arg('eq'),g.num(1)),g.arg('hi'),g.num(0))]),
    g.branch(not(eq(g.v('error'),g.text(''))),[stop()]),
    g.branch(not(or(eq(g.v('evtype'),g.text('T')),eq(g.v('evtype'),g.text('L')))),[g.call('material830')]),
    g.branch(not(eq(g.v('error'),g.text(''))),[stop()]),
    g.add('VStack',g.v('ev')),g.call('listlen %s',g.v('ev')),
    g.branch(not(eq(g.v('ev'),g.arg('targets'))),[
      g.del('VStack',g.text('last')),g.call('fail %s',g.text('ValueError: unpack count mismatch')),stop(),
    ]),
    g.set(tc,g.item('VStack',g.len('VStack'))),g.del('VStack',g.text('last')),
    g.call(nextTarget,g.num(1),g.arg('eq'),g.v(tc),g.num(1)),
  ]);
  const detect='detect path tuple assignment';
  g.body(g.define(detect,[]),[
    g.set(ti,g.num(1)),g.set(td,g.num(0)),g.set(te,g.num(0)),g.set(tn,g.num(1)),
    until(or(gt(g.v(ti),g.v('count')),gt(g.v(te),g.num(0))),[
      g.branch(nonString(),[...bracket(),g.branch(eq(g.v(td),g.num(0)),[
        g.branch(eq(tok(),g.text(',')),[g.change(tn,1)]),g.branch(eq(tok(),g.text('=')),[g.set(te,g.v(ti))]),
      ])]),g.change(ti,1),
    ]),
    g.branch(and(gt(g.v(te),g.num(0)),gt(g.v(tn),g.num(1))),[g.call(rhs,g.v(te),g.v('count'),g.v(tn)),g.set('pending',g.num(1))]),
  ]);
  const start='}6g:x(FKyfldR0?eG{,d';assert.equal(b[start].fields.VARIABLE[0],'pending');
  g.body(start,[g.branch(and(eq(g.item('Kind',g.num(1)),g.text('I')),eq(g.item('Tok',g.num(2)),g.text('.'))),[
    g.call(detect),g.branch(eq(g.v('pending'),g.num(1)),[
      g.branch(eq(g.v('error'),g.text('')),[g.change('pc',1)]),stop(),
    ]),
  ]),...g.chain(b[start].next)]);
  // Instance methods mutate the object by identity; an inner method can reuse
  // __recv for a list. Never write that temporary list back over the instance.
  const wb='bcontro_hy4m2en60',wbOld=b[wb].inputs.CONDITION[1];
  g.plug(wb,'CONDITION',[2,and(or(or(eq(g.v('w8oldt'),g.text('L')),eq(g.v('w8oldt'),g.text('D'))),eq(g.v('w8oldt'),g.text('E'))),wbOld)]);
  // f-string evaluation used to reconstruct tokens from the original editor
  // line, losing synthetic receiver/index substitutions. Retain the exact
  // caller token buffer (also valid for nested evaluation in STEP mode).
  const fEval='evaluate formatted token %s';
  g.body(g.define(fEval,['body']),[
    g.call('egSave764'),g.add('Tok',g.arg('body')),g.add('Kind',g.text('F')),
    g.call('fstr %s',g.num(1)),g.call('egRestore764'),
  ]);
  const fOld='bproced_2n3o32khy',fParent=b[fOld].parent,fNext=b[b[fOld].next].next;
  assert.equal(b[b[fOld].next].mutation.proccode,'tokenize %s');
  g.sub(fParent,[g.call(fEval,g.item('Tok',g.arg('idx'))),...g.chain(fNext)]);
  // Decode standard f-string literal escapes at the tokenization boundary.
  // The escape branch has its own append so the escaped quote is consumed.
  const join=(a,c)=>g.block('operator_join',{STRING1:g.rep(a),STRING2:g.rep(c)}),
    letter=(a,c)=>g.block('operator_letter_of',{LETTER:g.rep(a),STRING:g.rep(c)});
  const fLoop='bcontro_2l5c3n8fs';
  const escaped='formatted escape matched';g.gen.addVar('Interpreter',escaped,0);
  const escBody=[g.change('ep',1),g.set('ec',letter(g.v('ep'),g.arg('source'))),g.set(escaped,g.num(0))];
  const escapes=[['n',()=>g.text('\n')],['t',()=>g.text('\t')],['r',()=>g.v('literal: carriage return')],['v',()=>g.v('literal: vertical tab')],['f',()=>g.v('literal: form feed')],['a',()=>g.v('literal: bell')],['\\',()=>g.v('slash')],["'",()=>g.text("'")],['"',()=>g.v('dq')]];
  for(const [key,val] of escapes){escBody.push(g.call('nameEq776 %s %s',g.v('ec'),g.text(key)),g.branch(eq(g.v('cs776ok'),g.num(1)),[g.set('fbody',join(g.v('fbody'),val())),g.set(escaped,g.num(1))]));}
  escBody.push(g.branch(eq(g.v(escaped),g.num(0)),[g.set('fbody',join(join(g.v('fbody'),g.v('slash')),g.v('ec')))]));
  g.sub(fLoop,[g.branch(eq(letter(g.v('ep'),g.arg('source')),g.v('slash')),escBody,[g.set('fbody',join(g.v('fbody'),letter(g.v('ep'),g.arg('source'))))]),g.change('ep',1)]);
  // setdefault returns the actual value stored in the dictionary. Store
  // mutable defaults using the interpreter's existing list-slot reference
  // encoding and return the corresponding heap row on both hit and miss.
  const defaultKind='bdatase_h0k2dznkb';
  g.body(defaultKind,[g.branch(or(eq(g.v('d9vt'),g.text('L')),eq(g.v('d9vt'),g.text('D'))),[
    g.call('packRef827 %s %s %s %s',g.op('add',g.v('tqcpz'),g.num(1)),g.arg('hi'),g.v('d9v'),g.v('d9vt')),
    g.set('d9v',g.v('ev')),g.set('d9vt',g.v('evtype')),
  ]),...g.chain(b[defaultKind].next)]);
  const hit='bproced_h08335bie';g.body(hit,[g.set('valueRef827',g.v('itemRef827')),...g.chain(b[hit].next)]);
  const miss='bdatase_h0z94ozmv';
  g.body(miss,[g.set('valueRef827',g.num(0)),g.branch(or(eq(g.v('evtype'),g.text('!')),eq(g.v('evtype'),g.text('&'))),[
    g.set('valueRef827',g.v('ev')),g.set('ev',g.item('RefData826',g.v('valueRef827'))),
    g.branch(eq(g.v('evtype'),g.text('!')),[g.set('evtype',g.text('L'))],[g.set('evtype',g.text('D'))]),
  ]),...g.chain(b[miss].next)]);
  const beforePath='bdatase_wnb9am04k',afterPath='bdatase_wncenxkun';
  g.body(beforePath,[g.add('VStack',g.v('valueRef827')),...g.chain(b[beforePath].next)]);
  g.body(afterPath,[g.set('valueRef827',g.item('VStack',g.len('VStack'))),g.del('VStack',g.text('last')),...g.chain(b[afterPath].next)]);
  const postAssign='bdatade_1ui1pz6z1';
  g.body(postAssign,[g.branch(and(and(gt(g.v('valueRef827'),g.num(0)),or(eq(g.v('evtype'),g.text('L')),eq(g.v('evtype'),g.text('D')))),eq(g.item('Tok',g.v('count')),g.text(')'))),[
    g.call('zddot %s %s',g.num(3),g.v('count')),
    g.branch(and(gt(g.v('zdFound'),g.num(0)),eq(g.item('Tok',g.op('add',g.v('zdFound'),g.num(1))),g.text('setdefault'))),[
      g.call('bindRef827 %s %s',g.v('name'),g.v('valueRef827')),
    ]),
  ]),...g.chain(b[postAssign].next)]);
  return {iterationReferences:true,integerMethod:true,quotedStar:true,constructorKeyword:true,comprehensionResult:true,pathTupleAssignment:true,instanceReceiver:true,formattedTokens:true,setdefaultReference:true,removed:sweep(g.t)};
}};
