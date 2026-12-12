'use strict';

const {Graph,sweep} = require('../graph.cjs');

module.exports = {
  id: 'numeric-guarded-divisor-reduction',
  apply(project) {
    const g = new Graph(project, 'numeric-guarded-divisor-reduction');
    const n = x => g.num(x), t = x => g.text(x), v = x => g.v(x), arg = x => g.arg(x);
    const proc = (name, ...args) => g.call(name, ...args);
    const eq = (x,y) => g.op('equals',x,y), gt = (x,y) => g.op('gt',x,y);
    const add = (x,y) => g.op('add',x,y), sub = (x,y) => g.op('subtract',x,y);
    const mul = (x,y) => g.op('multiply',x,y), div = (x,y) => g.op('divide',x,y), mod = (x,y) => g.op('mod',x,y);
    const not = x => g.block('operator_not',{OPERAND:[2,x]});
    const and = (x,y) => g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]});
    const or = (x,y) => g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
    const set = (x,y) => g.set(x,y);
    const stop = () => g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
    const item = (l,i) => g.item(l,i);
    const names = {
      row:'N21 cached row', keys:'N21 cached functions', shapes:'N21 cached shapes',
      matched:'N21 shape', bound:'N21 argument', counter:'N21 induction variable',
      total:'N21 accumulator', first:'N21 first row', indent:'N21 base indent',
      tail:'N21 trailing row', sum:'N21 output', d:'N21 divisor', q:'N21 paired divisor'
    };
    const {row,keys,shapes,matched,bound,counter,total,first,indent,tail,sum,d,q}=names;
    for (const k of [keys,shapes]) g.gen.addList(g.t.name,k,[]);
    for (const k of Object.values(names).filter(k=>k!==keys && k!==shapes))
      g.gen.addVar(g.t.name,k,0);
    const hat = g.hat('RUN');
    g.body(hat,[g.clear(keys),g.clear(shapes),...g.entries(hat)]);
    const find = (l,value) => g.block('data_itemnumoflist',{ITEM:g.rep(value)},g.gen.LISTF(l));
    const math = (op,value) => g.block('operator_mathop',{NUM:g.rep(value)},{OPERATOR:[op,null]});
    const tok = i => item('Tok',n(i));
    const kind = i => item('Kind',n(i));
    const same = (a,b) => proc('nameEq776 %s %s',a,b);
    const fail = condition => g.branch(condition,[set(matched,n(0)),stop()]);
    const exact = (i,value) => [same(tok(i),value),fail(not(eq(v('cs776ok'),n(1))))];
    const checkKind = (i,k) => fail(not(eq(kind(i),t(k))));
    const atRow = (l,offset) => item(l,add(v(first),n(offset)));
    const rowIs = (offset, length) => [
      proc('tokenize program row %s',add(v(first),n(offset))),
      fail(not(eq(g.len('Tok'),n(length))))
    ];

    // A complete, side-effect-free counted reduction, not an identification
    // by function/fixture name. Require exact lexical tokens, local names
    // distinct from the parameter, and verified suite boundaries.
    const shape = 'recognize numeric divisor reduction %s';
    const scan = 'scan numeric divisor reduction %s';
    const scanId=g.define(scan,['fn']);
    g.body(g.define(shape,['fn']),[
      set(row,find(keys,arg('fn'))),
      g.branch(gt(v(row),n(0)),[set(matched,item(shapes,v(row))),stop()]),
      proc(scan,arg('fn')),g.add(keys,arg('fn')),g.add(shapes,v(matched))
    ]);
    g.body(scanId,[
      set(matched,n(0)),
      g.branch(not(eq(item('FnPN',arg('fn')),n(1))),[stop()]),
      set(first,item('FnStart',arg('fn'))),
      g.branch(gt(add(v(first),n(6)),item('FnEnd',arg('fn'))),[stop()]),
      g.branch(g.contains(item('FnName',arg('fn')),t('.')),[stop()]),
      set(indent,item('Indents',v(first))),
      // loop contains exactly its if-suite and induction update; if contains
      // exactly the reduction. Top-level initialization and return share indent.
      fail(not(eq(atRow('Ends',2),add(v(first),n(6))))),
      fail(not(eq(atRow('Ends',3),add(v(first),n(5))))),
      ...[1,2,6].map(offset=>fail(not(eq(atRow('Indents',offset),v(indent))))),
      fail(not(gt(atRow('Indents',3),v(indent)))),
      fail(not(eq(atRow('Indents',3),atRow('Indents',5)))),
      fail(not(gt(atRow('Indents',4),atRow('Indents',3)))),
      set(bound,item('FnPar',item('FnPO',arg('fn')))),
      ...rowIs(0,3),checkKind(1,'I'),checkKind(3,'N'),set(total,tok(1)),...exact(2,t('=')),...exact(3,t('0')),
      ...rowIs(1,3),checkKind(1,'I'),checkKind(3,'N'),set(counter,tok(1)),...exact(2,t('=')),...exact(3,t('1')),
      same(v(total),v(counter)),fail(eq(v('cs776ok'),n(1))),
      same(v(total),v(bound)),fail(eq(v('cs776ok'),n(1))),
      same(v(counter),v(bound)),fail(eq(v('cs776ok'),n(1))),
      ...rowIs(2,5),...exact(1,t('while')),...exact(2,v(counter)),...exact(3,t('<')),...exact(4,v(bound)),...exact(5,t(':')),
      ...rowIs(3,7),...exact(1,t('if')),...exact(2,v(bound)),...exact(3,t('%')),...exact(4,v(counter)),...exact(5,t('==')),checkKind(6,'N'),...exact(6,t('0')),...exact(7,t(':')),
      ...rowIs(4,3),...exact(1,v(total)),...exact(2,t('+=')),
      same(tok(3),v(counter)),
      g.branch(eq(v('cs776ok'),n(1)),[set(matched,n(1))],[
        checkKind(3,'N'),...exact(3,t('1')),set(matched,n(2))
      ]),
      ...rowIs(5,3),...exact(1,v(counter)),...exact(2,t('+=')),checkKind(3,'N'),...exact(3,t('1')),
      ...rowIs(6,2),...exact(1,t('return')),...exact(2,v(total)),
      set(tail,add(v(first),n(7))),
      g.repeat(sub(item('FnEnd',arg('fn')),add(v(first),n(6))),[
        proc('tokenize program row %s',v(tail)),
        fail(gt(g.len('Tok'),n(0))),g.change(tail,1)
      ])
    ]);

    const fast = 'apply guarded numeric divisor reduction %s %s';
    const until = (cond, command) => {
      const id=g.block('control_repeat_until',{CONDITION:[2,cond]});
      g.sub(id,command); return id;
    };
    g.body(g.define(fast,['x','mode']),[
      set(sum,n(1)),set(d,n(2)),
      until(or(gt(mul(v(d),v(d)),arg('x')),eq(v('stopreq'),n(1))),[
        g.branch(eq(mod(arg('x'),v(d)),n(0)),[
          set(q,div(arg('x'),v(d))),
          g.branch(eq(arg('mode'),n(1)),[
            set(sum,add(v(sum),v(d))),
            g.branch(not(eq(v(q),v(d))),[set(sum,add(v(sum),v(q)))])
          ],[
            g.change(sum,1),
            g.branch(not(eq(v(q),v(d))),[g.change(sum,1)])
          ])
        ]),
        g.change(d,1)
      ]),
      g.branch(not(eq(v('stopreq'),n(1))),[
        set('NV output',v(sum)),set('NV output type',t('N')),set('NV success',n(1))
      ])
    ]);

    const candidate='numeric candidate scan %s';
    const whileSeen='N21 while seen', modSeen='N21 modulo seen';
    g.gen.addVar(g.t.name,whileSeen,0);g.gen.addVar(g.t.name,modSeen,0);
    const src=()=>item('Src267',v('NC i'));
    const loop=g.b.bcontro_4aauz2rpm.inputs.SUBSTACK[1];
    g.sub('bcontro_4aauz2rpm',[
      g.branch(g.contains(src(),t('while ')),[set(whileSeen,n(1))]),
      g.branch(g.contains(src(),t('%')),[set(modSeen,n(1))]),
      ...g.chain(loop)
    ]);
    const cp=g.proc(candidate);
    const cNodes=g.entries(cp), at=cNodes.indexOf('bcontro_4aauz2rpm');
    g.body(cp,[...cNodes.slice(0,at),set(whileSeen,n(0)),set(modSeen,n(0)),...cNodes.slice(at)]);
    const cpLast=g.entries(cp);
    const eligible=and(eq(v('NC candidate'),n(0)),
      and(eq(item('FnPN',arg('fn')),n(1)),
        and(not(gt(n(6),sub(item('FnEnd',arg('fn')),item('FnStart',arg('fn'))))),
          and(eq(v(whileSeen),n(1)),eq(v(modSeen),n(1))))));
    g.body(cp,[...cpLast,g.branch(eligible,[set('NC candidate',n(2))])]);
    g.plug('bcontro_4i19sxpx5','CONDITION',[2,gt(v('NC candidate'),n(0))]);
    // Numeric try owns the usual snapshot and guard. Dispatch before the
    // expensive numeric VM setup only when the proven pattern and fast
    // domain hold; all other code follows the existing interpreter.
    const tryId=g.proc('numeric try %s'), body=g.entries(tryId);
    const index=body.indexOf('bdatade_4dncr00sv');
    const passArg=()=>item('Values',v('found'));
    const valid=()=>and(
      and(gt(v('found'),n(0)),eq(item('Types',v('found')),t('N'))),
      and(gt(passArg(),n(1)),
        and(not(gt(passArg(),n(1000000000))),eq(math('floor',passArg()),passArg())))
    );
    g.body(tryId,[...body.slice(0,index),
      g.branch(eq(v('NC candidate'),n(2)),[
        proc(shape,arg('fn')),
        g.branch(gt(v(matched),n(0)),[
          proc('lookup %s',item('FnPar',item('FnPO',arg('fn')))),
          g.branch(valid(),[proc(fast,passArg(),v(matched))])
        ]),stop()
      ]),
      ...body.slice(index)
    ]);
    return {guardedReduction:true,swept:sweep(g.t)};
  }
};
