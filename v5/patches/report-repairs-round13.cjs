'use strict';
const { Graph, sweep } = require('../graph.cjs');

module.exports = { id: 'report-repairs-round13', apply(project) {
  const g = new Graph(project, 'report-repairs-round13'), b=g.b;
  const v=name=>g.v(name), a=name=>g.arg(name), s=value=>g.text(value), n=value=>g.num(value);
  const call=(name,...args)=>g.call(name,...args), set=(name,value)=>g.set(name,value);
  const eq=(x,y)=>g.op('equals',x,y), gt=(x,y)=>g.op('gt',x,y), lt=(x,y)=>g.op('lt',x,y);
  const add=(x,y)=>g.op('add',x,y), sub=(x,y)=>g.op('subtract',x,y), mul=(x,y)=>g.op('multiply',x,y);
  const div=(x,y)=>g.op('divide',x,y), mod=(x,y)=>g.op('mod',x,y);
  const and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
  const not=x=>g.block('operator_not',{OPERAND:[2,x]});
  const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
  const letter=(i,x)=>g.block('operator_letter_of',{LETTER:g.rep(i),STRING:g.rep(x)});
  const length=x=>g.block('operator_length',{STRING:g.rep(x)});
  const floor=x=>g.block('operator_mathop',{NUM:g.rep(x)},{OPERATOR:['floor',null]});
  const item=(name,i)=>g.item(name,i), last=name=>item(name,s('last'));
  const index=(name,x)=>g.block('data_itemnumoflist',{ITEM:g.rep(x)},g.gen.LISTF(name));
  const replace=(name,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(name));
  const stop=()=>g.block('control_stop',{},{STOP_OPTION:['this script',null]});
  const tok=i=>item('Tok',i), kind=i=>item('Kind',i);
  const branch=(cond,yes,no)=>g.branch(cond,yes,no);
  const after=(id,seq)=>g.body(id,[...seq,...g.entries(id)]);
  const before=(id,seq)=>{const parent=b[id].parent;if(b[parent].next===id)g.body(parent,[...seq,...g.chain(id)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);g.sub(parent,[...seq,...g.chain(id)],slot)}};
  const until=(cond,body)=>{const id=g.block('control_repeat_until',{CONDITION:[2,cond]});g.sub(id,body);return id};
  const reg=name=>{g.gen.addVar('Interpreter',name,0);return name};
  const save=names=>names.map(name=>g.add('VStack',v(name)));
  const restore=names=>[...names].reverse().flatMap(name=>[set(name,last('VStack')),g.del('VStack',s('last'))]);
  const ev=(lo,hi)=>call('evalCtx828 %s %s %s',lo,hi,n(0));
  const fail=msg=>call('fail %s',msg);
  const guard=(id,test)=>g.plug(id,'CONDITION',[2,and(test,b[id].inputs.CONDITION[1])]);
  const plugArg=(id,value)=>g.plug(id,Object.keys(b[id].inputs)[0],g.rep(value));

  // An inner comprehension must resolve a free reference against any active
  // enclosing comprehension owned by the requested call frame.
  const scan='Comprehension reference scan', frame=reg('Reference scope position');
  g.plug('bcontro_dk3jksst','CONDITION',[2,gt(g.len('CompFrame827'),n(0))]);
  g.sub('bcontro_dk3jksst',[
    set(scan,g.len('CompVar827')),
    until(or(lt(v(scan),n(1)),lt(item('CompScope827',v(scan)),item('CompFrame827',n(1)))),[
      set(frame,index('CompFrame827',item('CompScope827',v(scan)))),
      branch(and(gt(v(frame),n(0)),eq(item('Comprehension reference owner',v(frame)),add(n(0),item('FrGen',a('depth'))))),[
        call('nameEq776 %s %s',item('CompVar827',v(scan)),a('nm')),
        branch(eq(v('cs776ok'),n(1)),[set('rKey826',join(join(join(s('@comp:'),item('CompScope827',v(scan))),s('|')),a('nm'))),set(scan,n(1))])]),
      g.change(scan,-1)
    ])
  ]);
  // A quoted dot inside a three-token list literal is data.
  guard('bcontro_53qzhuc3b',eq(kind(add(a('lo'),n(1))),s('O')));
  // A recursively evaluated call may use ex232args/tuplelit itself. The
  // outer tuple's comma count and lambda scan flag must survive that call.
  for(const [id,lo,hi] of [
    ['bproced_3mopyplvo',()=>v('tqlo'),()=>v('tqhi')],
    ['bproced_3obhmio1w',()=>v('tqlo'),()=>a('hi')],
    ['bex232_14bfrqf0fm',()=>v('tqlo'),()=>v('tqhi')],
    ['bex232_148pjygknw',()=>v('tqlo'),()=>a('hi')]
  ]){
    const inner=b[id].mutation.proccode;
    const wrapper=inner==='ex232piece %s %s'?'protected argument piece %s %s':'protected tuple element %s %s';
    if(!Object.values(b).some(block=>block.opcode==='procedures_prototype'&&block.mutation.proccode===wrapper)){
      g.body(g.define(wrapper,['lo','hi']),[...save(['tqnc','tqlf']),
        inner==='ex232piece %s %s'?call(inner,a('lo'),a('hi')):ev(a('lo'),a('hi')),
        ...restore(['tqnc','tqlf'])]);
    }
    const newCall=call(wrapper,lo(),hi());
    before(id,[newCall]);
    g.body(newCall,g.entries(id));
  }
  // CPython's arity diagnostic omits the actual count for excess unpacking.
  plugArg('bproced_aic8yj79',join(join(s('ValueError: too many values to unpack (expected '),v('Tuple scope element')),s(')')));

  // Keep the dynamic type in the context-manager error for generators and
  // other values that are not instances of user classes.
  const contextError='invalid context manager %s %s';
  g.body(g.define(contextError,['value','type']),[
    set('p6v',a('value')),set('p6t',a('type')),call('tname'),
    fail(join(join(s("TypeError: '"),v('p6msg')),s("' object does not support the context manager protocol")))
  ]);
  g.sub('bcontro_1800optau0',[call(contextError,v('ev'),v('evtype')),stop()]);
  g.sub('bcontro_18t2bxb5e',[call(contextError,a('mgr'),a('kind')),stop()]);

  // The binder stores formal parameters without the implicit method receiver.
  // Include it when reporting the callable's original positional arity.
  const implicit=reg('Implicit positional receiver'), required=reg('Required positional parameters');
  const param=reg('Arity parameter index'), formal=reg('Arity description'), given=reg('Arity supplied count');
  const arity='report excess positional arguments';
  g.body(g.define(arity),[
    set(implicit,n(0)),
    branch(and(eq(last('Method call depth'),v('cdepth')),eq(last('Method call name'),item('FnName',v('fi')))),[set(implicit,n(1))]),
    set(required,n(0)),set(param,v('fpo')),
    g.repeat(v('z757pos'),[
      branch(eq(item('FnPar',v(param)),s('/')),[g.change(param,1)]),
      branch(eq(item('FnDef',v(param)),s('')),[g.change(required,1)]),g.change(param,1)]),
    set(required,add(v(required),v(implicit))),set(given,add(v('kwnpos'),v(implicit))),
    branch(eq(v(required),add(v('z757pos'),v(implicit))),[
      branch(eq(v(required),n(1)),[set(formal,s('1 positional argument'))],[set(formal,join(v(required),s(' positional arguments')))])
    ],[set(formal,join(join(join(s('from '),v(required)),s(' to ')),join(add(v('z757pos'),v(implicit)),s(' positional arguments'))))]),
    branch(eq(v(given),n(1)),[
      fail(join(join(join(join(s('TypeError: '),item('FnName',v('fi'))),s('() takes ')),v(formal)),s(' but 1 was given')))
    ],[
      fail(join(join(join(join(join(s('TypeError: '),item('FnName',v('fi'))),s('() takes ')),v(formal)),s(' but ')),
        join(v(given),s(' were given'))))
    ])
  ]);
  g.sub('bcontro_191e93vhtv',[call(arity),stop()]);

  // Parse dumps' options using the original argument token ranges. Each
  // argument is evaluated exactly once, with a private accumulated state.
  const pretty=reg('JSON pretty output'), padding=reg('JSON indentation text'), ascii=reg('JSON ensure ASCII');
  const scanPos=reg('JSON argument separator'), depth=reg('JSON argument depth');
  const chunk=reg('JSON argument end'), option=reg('JSON keyword option'), spaces=reg('JSON spaces');
  const quote='JSON quote Unicode unit %s';
  const hex='0123456789abcdef';
  g.body(g.define(quote,['unit']),[
    call('uUnitOrd829 %s %s %s',a('unit'),n(0),n(65535)),
    branch(gt(v('ordCode829'),n(126)),[
      set('j754s',join(s('\\u'),join(
        join(letter(add(floor(div(v('ordCode829'),n(4096))),n(1)),s(hex)),
          letter(add(mod(floor(div(v('ordCode829'),n(256))),n(16)),n(1)),s(hex))),
        join(letter(add(mod(floor(div(v('ordCode829'),n(16))),n(16)),n(1)),s(hex)),
          letter(add(mod(v('ordCode829'),n(16)),n(1)),s(hex))))))])
  ]);
  const printable=Array.from({length:95},(_,i)=>String.fromCharCode(i+32)).join('');
  before('bdatase_18odis936p',[branch(and(and(eq(v(ascii),n(1)),eq(v('j754esc'),n(0))),not(g.contains(s(printable),v('j754s')))),[
    call(quote,v('j754s'))])]);

  const indentLine='JSON indent at depth %s';
  g.body(g.define(indentLine,['depth']),[
    set('ev',s('\n')),g.repeat(a('depth'),[set('ev',join(v('ev'),v(padding)))])
  ]);
  const appendDump=value=>replace('JsonDump',g.len('JsonDump'),join(last('JsonDump'),value));
  // Indent an element or a key, never the value after its colon. Empty
  // arrays and objects keep their compact representation.
  before('bcontro_18p58962eh',[branch(eq(v(pretty),n(1)),[
    branch(gt(last('JsonIdx'),n(1)),[appendDump(s(','))]),
    call(indentLine,g.len('JsonDump')),appendDump(v('ev'))
  ])]);
  guard('bcontro_18p58962eh',eq(v(pretty),n(0)));
  before('bcontro_18qscdm7my',[branch(and(eq(v(pretty),n(1)),gt(last('JsonLen'),n(0))),[
    call(indentLine,sub(g.len('JsonDump'),n(1))),appendDump(v('ev'))
  ])]);

  const dump='JSON dump configured %s %s %s %s %s';
  g.body(g.define(dump,['value','type','pretty','pad','ascii']),[
    ...save([pretty,padding,ascii]),set(pretty,a('pretty')),set(padding,a('pad')),set(ascii,a('ascii')),
    g.clear('JsonDump'),g.clear('JsonIdx'),g.clear('JsonLen'),call('jdump754 %s %s',a('value'),a('type')),
    g.clear('JsonDump'),g.clear('JsonIdx'),g.clear('JsonLen'),...restore([pretty,padding,ascii])
  ]);
  const args='JSON dump arguments %s %s %s %s %s %s %s %s %s';
  const next=()=>add(v(chunk),n(2));
  const recur=(value,type,pad,formatted,ensure,indentSeen,asciiSeen)=>call(args,next(),a('hi'),value,type,pad,formatted,ensure,indentSeen,asciiSeen);
  const usual=()=>[a('value'),a('type'),a('pad'),a('pretty'),a('ascii'),a('indentSeen'),a('asciiSeen')];
  const isKeyword=()=>and(eq(kind(a('lo')),s('I')),and(eq(kind(add(a('lo'),n(1))),s('O')),eq(tok(add(a('lo'),n(1))),s('='))));
  g.body(g.define(args,['lo','hi','value','type','pad','pretty','ascii','indentSeen','asciiSeen']),[
    branch(gt(a('lo'),a('hi')),[
      branch(eq(a('type'),s('')),[fail(s("TypeError: dumps() missing 1 required positional argument: 'obj'"))],[
        call(dump,a('value'),a('type'),a('pretty'),a('pad'),a('ascii'))]),stop()
    ]),
    set(scanPos,a('lo')),set(depth,n(0)),
    until(or(gt(v(scanPos),a('hi')),and(eq(v(depth),n(0)),and(eq(kind(v(scanPos)),s('O')),eq(tok(v(scanPos)),s(','))))),[
      branch(eq(kind(v(scanPos)),s('O')),[
        branch(g.contains(s('([{'),tok(v(scanPos))),[g.change(depth,1)]),
        branch(g.contains(s(')]}'),tok(v(scanPos))),[g.change(depth,-1)])]),g.change(scanPos,1)
    ]),
    set(chunk,sub(v(scanPos),n(1))),set(option,s('')),
    branch(isKeyword(),[set(option,tok(a('lo')))]),
    branch(and(not(eq(v(option),s(''))),not(or(eq(v(option),s('indent')),eq(v(option),s('ensure_ascii'))))),[
      fail(join(join(s("TypeError: dumps() got an unexpected keyword argument '"),v(option)),s("'"))),stop()]),
    branch(and(eq(v(option),s('')),not(eq(a('type'),s('')))),[fail(s('TypeError: dumps() takes 1 positional argument')) ,stop()]),
    branch(or(and(eq(v(option),s('indent')),eq(a('indentSeen'),n(1))),and(eq(v(option),s('ensure_ascii')),eq(a('asciiSeen'),n(1)))),[
      fail(join(s('SyntaxError: keyword argument repeated: '),v(option))),stop()
    ]),
    ...save([chunk,option]),
    branch(eq(v(option),s('')),[ev(a('lo'),v(chunk))],[ev(add(a('lo'),n(2)),v(chunk))]),
    ...restore([chunk,option]),
    branch(not(eq(v('error'),s(''))),[stop()]),
    branch(eq(v(option),s('')),[recur(v('ev'),v('evtype'),...usual().slice(2)),stop()]),
    branch(eq(v(option),s('ensure_ascii')),[
      call('truth %s %s',v('ev'),v('evtype')),
      recur(a('value'),a('type'),a('pad'),a('pretty'),v('truthv'),a('indentSeen'),n(1)),stop()
    ]),
    branch(eq(v('evtype'),s('Z')),[recur(a('value'),a('type'),s(''),n(0),a('ascii'),n(1),a('asciiSeen')),stop()]),
    branch(eq(v('evtype'),s('S')),[recur(a('value'),a('type'),v('ev'),n(1),a('ascii'),n(1),a('asciiSeen')),stop()]),
    branch(or(eq(v('evtype'),s('B')),and(eq(v('evtype'),s('N')),and(eq(mod(v('ev'),n(1)),n(0)),not(g.contains(v('ev'),s('.')))))),[
      set(spaces,s('')),g.repeat(v('ev'),[set(spaces,join(v(spaces),s(' ')))]),
      recur(a('value'),a('type'),v(spaces),n(1),a('ascii'),n(1),a('asciiSeen')),stop()
    ]),
    fail(s("TypeError: indent must be an integer, string, or None"))
  ]);
  const json=g.proc('json754 %s %s %s');
  after(json,[branch(eq(a('fn'),s('dumps')),[call(args,a('lo'),a('hi'),s(''),s(''),s(''),n(0),n(1),n(0),n(0)),stop()])]);

  // The existing datetime module exposes native date class handles; a from
  // import must bind the same handle under the imported name.
  const importedDate=reg('Imported datetime class');
  after('bdataad_xbp4ydku0',[branch(and(eq(tok(n(2)),s('datetime')),or(eq(tok(v('mfk')),s('datetime')),or(eq(tok(v('mfk')),s('date')),eq(tok(v('mfk')),s('timedelta'))))),[
    set(importedDate,tok(v('mfk'))),
    branch(eq(tok(add(v('mfk'),n(1))),s('as')),[g.change('mfk',2)]),
    call('assign %s %s %s',tok(v('mfk')),v(importedDate),s('DCLS'))
  ])]);
  const dateClass=()=>eq(v('xb'),s('DCLS'));
  for(const id of ['bcontro_1aaal3ess','v5:Interpreter:638'])before(id,[
    branch(dateClass(),[call('dtcls %s %s %s %s',v('xa'),tok(add(a('lo'),n(2))),add(a('lo'),n(4)),sub(a('hi'),n(1))),stop()]),
    branch(or(eq(v('xb'),s('H')),or(eq(v('xb'),s('Q')),eq(v('xb'),s('W')))),[
      call('objmeth %s %s %s %s %s',v('xb'),v('xa'),tok(add(a('lo'),n(2))),add(a('lo'),n(4)),sub(a('hi'),n(1))),stop()])
  ]);
  after('bdataad_32ntwqp',[branch(and(eq(kind(a('lo')),s('I')),and(eq(tok(add(a('lo'),n(1))),s('(')),eq(tok(a('hi')),s(')')))),[
    call('lookup %s',tok(a('lo'))),
    branch(eq(item('Types',v('found')),s('DCLS')),[
      call('callEnd830 %s %s',add(a('lo'),n(1)),a('hi')),
      branch(eq(v('scanEnd830'),a('hi')),[
        call('lookup %s',tok(a('lo'))),call('dtfn %s %s %s',item('Values',v('found')),add(a('lo'),n(2)),sub(a('hi'),n(1))),
        set('fnlimit',last('Expression depth entries')),g.del('Expression depth entries',s('last')),stop()
      ])
    ])
  ])]);

  // Character classes store the union of literal/range members and the
  // three complemented shorthand sets. A separate flag represents a
  // negated class, so an escaped leading caret remains literal.
  const categories=[['d','0123456789'],['w','ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_'],['s',null]];
  const complement=categories.map(([key])=>reg('Regex class complement '+key));
  const escaped=reg('Regex class escape'), handled=reg('Regex class escaped category'), neg=reg('Regex class negation');
  const literalSet=reg('Regex class literals'), matched=reg('Regex class matched');
  const chars=i=>categories[i][1]===null?v('literal: space tab LF CR'):s(categories[i][1]);
  after('bdatase_10prh0dn0w',[...complement.map(name=>set(name,n(0))),set(neg,n(0))]);
  after('bdatase_10pvlcz0hy',[set(neg,n(1))]);
  before('bcontro_10ql5t0hud',[branch(eq(letter(v('rxI'),v('rxP')),s(']')),[
    set('rxC',s(']')),g.change('rxI',1)])]);
  const classLoop='bcontro_10ql5t0hud', oldClassBody=g.chain(b[classLoop].inputs.SUBSTACK[1]);
  const escapeBody=[
    g.change('rxI',1),set(escaped,letter(v('rxI'),v('rxP'))),set(handled,n(0)),
    ...categories.map(([key],i)=>branch(eq(v(escaped),s(key)),[
      call('compareText %s %s',v(escaped),s(key.toUpperCase())),
      branch(eq(v('cmp'),n(0)),[set(complement[i],n(1))],[set('rxC',join(v('rxC'),chars(i)))]),
      set(handled,n(1))
    ])),
    branch(eq(v(handled),n(0)),[
      branch(eq(v(escaped),s('n')),[set('rxC',join(v('rxC'),s('\n')))],[
        branch(eq(v(escaped),s('t')),[set('rxC',join(v('rxC'),s('\t')))],[
          branch(eq(v(escaped),s('r')),[set('rxC',join(v('rxC'),v('literal: carriage return')))],[set('rxC',join(v('rxC'),v(escaped)))])])])
    ]),g.change('rxI',1)
  ];
  g.sub(classLoop,[branch(eq(letter(v('rxI'),v('rxP')),s('\\')),escapeBody,oldClassBody)]);
  g.plug('bdatase_10qncxj061','VALUE',g.rep(join(join(join(join(v(neg),v(complement[0])),v(complement[1])),v(complement[2])),v('rxC'))));
  g.plug('bdatase_10ppb5t974','VALUE',s('KC'));
  const classMatch='match compiled character class %s %s';
  g.body(g.define(classMatch,['char','data']),[
    call('substr %s %s %s',a('data'),n(5),length(a('data'))),set(literalSet,v('ev')),
    branch(eq(mod(floor(div(v('rxFlags'),n(2))),n(2)),n(1)),[
      call('rxlowset %s',v(literalSet)),set(literalSet,v('rxC2')),call('rxlow %s',a('char')),
      call('rxinch %s %s',v('rxC'),v(literalSet))
    ],[call('rxinch %s %s',a('char'),v(literalSet))]),set(matched,v('ev')),
    ...categories.map((_,i)=>branch(and(eq(v(matched),n(0)),eq(letter(n(i+2),a('data')),n(1))),[
      call('rxinch %s %s',a('char'),chars(i)),branch(eq(v('ev'),n(0)),[set(matched,n(1))])
    ])),
    branch(eq(letter(n(1),a('data')),n(1)),[set('ev',not(eq(v(matched),n(1))))],[set('ev',v(matched))]),
    set('evtype',s('B'))
  ]);
  after('bcontro_10lpv9b6ok',[branch(eq(v('rxY0'),s('KC')),[call(classMatch,v('rxCh'),v('rxD0'))])]);

  return {removed:sweep(g.t)};
}};
