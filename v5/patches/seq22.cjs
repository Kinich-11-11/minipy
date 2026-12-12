'use strict';

const assert = require('node:assert/strict');
const { Graph, sweep } = require('../graph.cjs');

module.exports = {
  id: 'round22-numeric-sequences',
  apply(project) {
    const g = new Graph(project, 'round22-numeric-sequences');
    const b = g.b;
    const n = x => g.num(x), s = x => g.text(x), v = x => g.v(x), a = x => g.arg(x);
    const call = (p,...args) => g.call(p,...args);
    const eq = (x,y) => g.op('equals',x,y), gt = (x,y) => g.op('gt',x,y);
    const add = (x,y) => g.op('add',x,y), sub = (x,y) => g.op('subtract',x,y);
    const not = x => g.block('operator_not',{OPERAND:[2,x]});
    const and = (x,y) => g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
    const or = (x,y) => g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
    const all=(...checks)=>checks.reduce(and);
    const tok = i => g.item('Tok',n(i)), kind = i => g.item('Kind',n(i));
    const opLookup = (l,i) => g.block('data_itemnumoflist',{ITEM:g.rep(i)},g.gen.LISTF(l));
    const repl=(l,i,val)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(val)},g.gen.LISTF(l));
    const stop=()=>g.block('control_stop',{}, { STOP_OPTION:['this script',null] });
    const varNew=k=>g.gen.addVar(g.t.name,k,0);
    const before=(old,commands)=>{
      const p=b[old].parent, chain=[...commands,old,...g.entries(old)];
      if(b[p].next===old)g.body(p,chain);
      else {
        const slot=Object.keys(b[p].inputs).find(k=>b[p].inputs[k][1]===old);
        assert(slot,old);
        g.sub(p,chain,slot);
      }
    };
    const enumOps='N22 indexed iterator op',enumSlots='N22 indexed iterator slot',pending='N22 indexed iterator pending';
    const enumHit='N22 indexed iterator match', enumHead='N22 indexed iterator head';
    const selfRecursive='N22 recursion scan';
    const ccOffset='N22 concatenate offset';
    for(const key of [enumHit,enumHead,selfRecursive,ccOffset])varNew(key);
    for(const key of [enumOps,enumSlots,pending])g.gen.addList(g.t.name,key,[]);
    const hat=g.hat('RUN');
    g.body(hat,[g.clear(enumOps),g.clear(enumSlots),g.clear(pending),...g.entries(hat)]);
    const enumName='numeric compile enumerate target %s %s %s %s';
    const enumFast=g.define(enumName,['row','index','target','hi']);

    // Compile a plain two-name destructuring loop over the actual builtin
    // enumerate(sequence) (no named or start arguments). Reuse the existing
    // list/tuple/range FOR instruction and record which local receives its
    // zero-based index.
    const enumBuild='numeric build enumerate loop %s %s %s %s %s';
    const enumBuildDef=g.define(enumBuild,['row','iter','cursor','index','target']);
    g.body(enumBuildDef,[
      // numeric for build emits three setup operations before its FOR op.
      g.add(enumOps,add(g.len('NC op'),n(4))),
      g.add(enumSlots,a('index')),
      call('numeric for build %s %s %s %s',a('row'),a('target'),a('iter'),a('cursor'))
    ]);
    g.body(enumFast,[
      call('numeric scan %s %s',n(8),a('hi')),
      g.branch(gt(v('NC first comma'),n(0)),[g.set('NC bad',n(1)),stop()]),
      call('numeric expression %s %s',n(8),a('hi')),
      call('numeric new slot'),
      g.add(pending,v('NC slot')),
      call('numeric new slot'),
      call(enumBuild,a('row'),g.item(pending,s('last')),v('NC slot'),a('index'),a('target')),
      g.del(pending,s('last'))
    ]);
    const enumBind='numeric bind enumerate locals %s %s %s %s';
    g.body(g.define(enumBind,['row','index name','value name','hi']),[
      call('numeric slot %s',a('index name')),
      g.add(pending,v('NC slot')),
      call('numeric slot %s',a('value name')),
      call(enumName,a('row'),g.item(pending,s('last')),v('NC slot'),a('hi')),
      g.del(pending,s('last'))
    ]);
    const length=g.len('Tok');
    before('bcontro_1c6igld1e',[
      g.branch(all(gt(length,n(9)),eq(kind(2),s('I')),eq(tok(3),s(',')),eq(kind(4),s('I')),
        eq(tok(5),s('in')),eq(tok(6),s('enumerate')),eq(tok(7),s('(')),
        eq(g.item('Tok',sub(g.len('Tok'),n(1))),s(')')),eq(g.item('Tok',g.len('Tok')),s(':'))),[
        call('nameEq776 %s %s',tok(6),s('enumerate')),
        g.branch(eq(v('cs776ok'),n(1)),[
          call(enumBind,a('row'),tok(2),tok(4),sub(g.len('Tok'),n(2))),stop()
        ])
      ])
    ]);
    const addr=slot=>add(v('NV base'),slot);
    const cv=()=>g.item('NV local value',addr(v('NV b')));
    const frameFn = () => g.item('NV frame fn',s('last'));
    const join=(l,r)=>g.block('operator_join',{STRING1:g.rep(l),STRING2:g.rep(r)});
    const runtimeGuard='numeric guard enumerate lookup %s';
    g.body(g.define(runtimeGuard,['cursor']),[
      g.branch(eq(a('cursor'),n(0)),[
        // Local shadowing is a compile-time property; global bindings are
        // resolved when the iterator is created, never on later iterations.
        g.branch(gt(opLookup('NC variable key',join(frameFn(),s('|enumerate'))),n(0)),[
          g.set('NV bad',n(1)),stop()
        ]),
        call('lookup %s',s('enumerate')),
        g.branch(or(gt(v('found'),n(0)),gt(opLookup('FnName',s('enumerate')),n(0))),[
          g.set('NV bad',n(1)),stop()
        ])
      ])
    ]);
    before('bcontro_41ai60j9e',[
      g.set(enumHit,opLookup(enumOps,sub(v('NV pc'),n(1)))),
      g.branch(gt(v(enumHit),n(0)),[
        g.set(enumHead,g.item(enumSlots,v(enumHit))),
        call(runtimeGuard,cv()),
        g.branch(eq(v('NV bad'),n(1)),[stop()])
      ])
    ]);
    before('bdatare_40z3c9op8',[
      g.branch(gt(v(enumHit),n(0)),[
        repl('NV local value',addr(v(enumHead)),cv()),
        repl('NV local type',addr(v(enumHead)),s('N'))
      ])
    ]);

    // Sequence concatenation creates a fresh container while keeping each
    // element's typed heap reference (shallow copy, like Python).
    const concat='numeric concatenate homogeneous sequences %s %s %s';
    const copy='numeric append shallow cells %s %s %s %s';
    const copyId=g.define(copy,['offset','dst','src','n']);
    g.body(copyId,[
      g.set(ccOffset,n(0)),
      g.repeat(a('n'),[
        repl('NV heap value',add(add(g.item('NV heap start',a('dst')),a('offset')),v(ccOffset)),
          g.item('NV heap value',add(g.item('NV heap start',a('src')),v(ccOffset)))),
        repl('NV heap type',add(add(g.item('NV heap start',a('dst')),a('offset')),v(ccOffset)),
          g.item('NV heap type',add(g.item('NV heap start',a('src')),v(ccOffset)))),
        g.change(ccOffset,1)
      ])
    ]);
    const size=x=>g.item('NV heap size',a(x));
    const count=()=>add(size('left'),size('right'));
    g.body(g.define(concat,['left','right','type']),[
      call('numeric allocate %s %s %s %s',count(),count(),a('type'),n(0)),
      g.branch(eq(v('NV bad'),n(1)),[stop()]),
      call(copy,n(0),v('NV heap'),a('left'),size('left')),
      call(copy,size('left'),v('NV heap'),a('right'),size('right')),
      g.add('NV value',v('NV heap')),g.add('NV type',a('type'))
    ]);
    before('bcontro_37fhdep04',[
      g.branch(all(eq(a('op'),n(17)),eq(v('NV ltype'),v('NV rtype')),
        or(eq(v('NV ltype'),s('L')),eq(v('NV ltype'),s('T')))),[
        call(concat,v('NV lhs'),v('NV rhs'),v('NV ltype')),stop()
      ])
    ]);

    // A self-recursive call plus an iteration over range is strong evidence
    // of a potentially hot numerical loop. This is only an eligibility
    // hint; the existing compiler and runtime guards still decide fallback.
    before('bcontro_4aauz2rpm',[g.set(selfRecursive,n(0))]);
    before('bdatach_4a9rvbzq5',[
      g.branch(g.contains(g.item('Src267',v('NC i')),join(g.item('FnName',a('fn')),s('('))),[
        g.set(selfRecursive,n(1))
      ])
    ]);
    const old=b.bcontro_4ajgapae3.inputs.CONDITION[1];
    g.plug('bcontro_4ajgapae3','CONDITION',[2,or(old,and(eq(v(selfRecursive),n(1)),eq(v('NC temp'),n(1))))]);

    return {enumerate:true,sequenceConcatenation:true,removed:sweep(g.t)};
  }
};
