'use strict';
const assert = require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');

module.exports={
  id:'round23-objects',
  apply(project){
    const g=new Graph(project,'round23-objects'), b=g.b;
    const n=x=>g.num(x), s=x=>g.text(x), v=x=>g.v(x), a=x=>g.arg(x);
    const call=(p,...args)=>g.call(p,...args);
    const eq=(x,y)=>g.op('equals',x,y);
    const any=(x,...values)=>values.map(k=>eq(x(),s(k))).reduce((l,r)=>g.block('operator_or',{OPERAND1:[2,l],OPERAND2:[2,r]}));
    const stop=()=>g.block('control_stop',{}, {STOP_OPTION:['this script',null]});
    const before=(id,commands)=>{
      const p=b[id].parent;
      assert.equal(b[p].next,id);
      g.body(p,[...commands,id,...g.entries(id)]);
    };
    const none=()=>[g.set('ev',s('')),g.set('evK',s('')),g.set('evtype',s('Z')),g.set('valueRef827',n(0)),stop()];
    // update() is a no-op. Do not try evaluating an empty argument list.
    const update='bcontro_h65i3nv9b';
    assert.equal(b[update].inputs.SUBSTACK[1],'bdatase_n1vtw0e7j');
    g.sub(update,[
      g.branch(g.op('gt',a('lo'),a('hi')),none()),
      ...g.chain('bdatase_n1vtw0e7j')
    ]);
    // The constructor already parses a positional mapping followed by
    // keywords. Keep the ordinary pair path below: it commits in order,
    // including partial updates on error and Python bool/integer equality.
    before('bdatach_n2phqilus',[
      g.branch(eq(v('kwd'),n(0)),[
        g.branch(eq(g.item('Tok',v('kwp')),s('**')),[
          g.branch(eq(v('kwp'),a('lo')),[g.set('kwhas',n(1))]),
          g.branch(eq(g.item('Tok',g.op('subtract',v('kwp'),n(1))),s(',')),[g.set('kwhas',n(1))])
        ])
      ])
    ]);
    g.sub('bcontro_n4m033l72',[
      call('intrinsic call %s %s %s %s',s('dict'),a('lo'),a('hi'),n(0)),
      g.branch(eq(v('error'),s('')),[
        call('dupd %s %s',a('rec'),v('ev')),
        call('assign %s %s %s',a('nm'),v('ev'),s('D')),
        call('publish %s',a('nm'))
      ],[stop()]),
      ...none()
    ]);
    // Materialize a single-pass source once, without re-evaluating it.
    before('bcontro_h5pea9o7u',[
      g.branch(eq(v('error'),s('')),[
        g.branch(any(()=>v('evtype'),'K','V','I'),[call('view826 %s %s',v('ev'),v('evtype'))]),
        g.branch(eq(v('evtype'),s('Y')),[call('drain827 %s',v('ev'))]),
        g.branch(eq(v('evtype'),s('G')),[call('gconv')])
      ])
    ]);
    // A string is a sequence of Unicode characters; validate its length
    // with the same two-item check used for lists and tuples.
    before('bdatase_m9ubdhohf',[
      g.branch(eq(v('evtype'),s('S')),[call('charsplit')])
    ]);
    // Do not turn views into anonymous lists before the formatter sees them.
    const anchor='bcontro_7vbp2q2p',parent=b[anchor].parent;
    assert.equal(b[parent].next,anchor);
    g.body(parent,[
      g.branch(any(()=>a('fn'),'str','repr','ascii'),[
        g.branch(any(()=>v('evtype'),'K','I','V'),[
          call('strval %s %s',v('ev'),v('evtype')),
          g.branch(eq(a('fn'),s('ascii')),[call('z736asc %s',v('ev'))]),
          g.set('pending',n(1)),stop()
        ])
      ]),
      // Reuse the writable namespace already exposed by obj.__dict__.
      g.branch(eq(a('fn'),s('vars')),[
        g.branch(eq(v('evtype'),s('O')),[
          call('instance namespace %s',v('ev'))
        ],[call('fail %s',s('TypeError: vars() argument must have __dict__ attribute'))]),
        g.set('pending',n(1)),stop()
      ]),
      anchor,...g.entries(anchor)
    ]);
    return {removed:sweep(g.t)};
  }
};
