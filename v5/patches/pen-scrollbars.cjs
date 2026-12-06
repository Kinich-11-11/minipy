'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { Graph, sweep, walk } = require('../graph.cjs');

// Scratch stage coordinates. The text viewport excludes the scrollbar gutters.
// Page indices are one-based; horizontal offsets are character counts (zero-based).
const panes = [
  { id: 'code-x', offset: 'hscroll', list: 'Code', visible: 43, x: -201, y: -113, dx: 1, dy: 0, span: 250, base: 0 },
  { id: 'code-y', offset: 'page', list: 'Code', visible: 15, x: 56, y: 103, dx: 0, dy: -1, span: 210, base: 1 },
  { id: 'vars-x', offset: 'vhscroll', list: 'Names', visible: 24, x: 74, y: 34, dx: 1, dy: 0, span: 141, base: 0 },
  { id: 'vars-y', offset: 'varpage', list: 'Names', visible: 4, firstY: 96, x: 222, y: 98, dx: 0, dy: -1, span: 58, base: 1 },
  { id: 'out-x', offset: 'ohscroll', list: 'Output', visible: 24, x: 74, y: -113, dx: 1, dy: 0, span: 141, base: 0 },
  { id: 'out-y', offset: 'outpage', list: 'Output', visible: 9, firstY: 12, x: 222, y: 9, dx: 0, dy: -1, span: 116, base: 1 },
  { id: 'full-out-x', offset: 'ohscroll', list: 'Output', visible: 74, x: -223, y: -115, dx: 1, dy: 0, span: 437, base: 0, mode: 1 },
  { id: 'full-out-y', offset: 'outpage', list: 'Output', visible: 16, firstY: 96, x: 222, y: 97, dx: 0, dy: -1, span: 204, base: 1, mode: 1 },
].map((p, i) => ({ mode: 0, ...p, axis: i + 1, max: `scroll max ${p.id}`, thumb: `scroll thumb ${p.id}` }));

const [CX, CY, VX, VY, OX, OY, FX, FY] = panes;
const DRAG = 'scroll drag axis';
const GRIP = 'scroll grip';
const EXPANDED = 'console expanded';
const ROWS = 'console visible rows';
const SAVED_PAGE = 'console saved page', SAVED_X = 'console saved x', SAVED_FOLLOW = 'console saved follow';
const BACKDROP = 'desk', FULL_BACKDROP = 'desk console';
const ICON_X = 222, ICON_Y = 21, FULL_ICON_Y = 109;
const TRACK = '#ededed', THUMB = '#c8c8c8', ACTIVE = '#b8b8b8';

// Preserve the original toolbar, footer, palette and dimensions. Only replace
// the central editor/variables/console backdrop region with one output panel.
function addExpandedBackdrop(project, entries) {
  const stage=project.targets.find(t=>t.isStage), original=stage.costumes.find(c=>c.name===BACKDROP);
  assert(original); assert(!stage.costumes.some(c=>c.name===FULL_BACKDROP));
  const svg=entries.find(e=>e.name===original.md5ext).data.toString('utf8');
  const start=svg.indexOf('<rect x="10" y="62" width="291"'), end=svg.indexOf('<line x1="0" y1="343"');
  assert(start>=0&&end>start&&svg.slice(start,end).includes('>CONSOLE<'));
  const central='<rect x="10" y="62" width="460" height="236" fill="#fafafa" stroke="#d9d9d9"/>\n'+
    '<text x="17" y="80" font-family="Arial" font-weight="700" font-size="8" fill="#666">CONSOLE</text>\n';
  const data=Buffer.from(svg.slice(0,start)+central+svg.slice(end));
  const assetId=crypto.createHash('md5').update(data).digest('hex'), md5ext=assetId+'.svg';
  assert(!entries.some(e=>e.name===md5ext)); entries.push({name:md5ext,data});
  stage.costumes.push({...original,name:FULL_BACKDROP,assetId,md5ext});
}

function switchBackdrop(g,name) {
  const menu=g.gen.B(g.t.name,'looks_backdrops',{shadow:true,fields:{BACKDROP:[name,null]}});
  return g.block('looks_switchbackdropto',{BACKDROP:[1,menu]});
}

function vocabulary(g) {
  const n = x => g.num(x), s = x => g.text(x), v = x => g.v(x), a = x => g.arg(x);
  return {
    n, s, v, a,
    add: (x,y) => g.op('add', x,y), sub: (x,y) => g.op('subtract', x,y),
    mul: (x,y) => g.op('multiply', x,y), div: (x,y) => g.op('divide', x,y),
    eq: (x,y) => g.op('equals', x,y), gt: (x,y) => g.op('gt', x,y), lt: (x,y) => g.op('lt', x,y),
    and: (x,y) => g.block('operator_and', { OPERAND1: [2,x], OPERAND2: [2,y] }),
    or: (x,y) => g.block('operator_or', { OPERAND1: [2,x], OPERAND2: [2,y] }),
    not: x => g.block('operator_not', { OPERAND: [2,x] }),
    abs: x => g.block('operator_mathop', { NUM: g.rep(x) }, { OPERATOR: ['abs',null] }),
    round: x => g.block('operator_round', { NUM: g.rep(x) }),
    length: x => g.block('operator_length', { STRING: g.rep(x) }),
    letter: (i,x) => g.block('operator_letter_of', { LETTER: g.rep(i), STRING: g.rep(x) }),
    join: (x,y) => g.block('operator_join', { STRING1: g.rep(x), STRING2: g.rep(y) }),
    until: (cond, body) => { const k = g.block('control_repeat_until', { CONDITION: [2,cond] }); g.sub(k,body); return k; },
    set: (name,x) => g.set(name,x), call: (name,...args) => g.call(name,...args),
    branch: (cond,yes,no) => g.branch(cond,yes,no),
  };
}

// Replace only the documented numeric literals in a known procedure/subtree.
function literal(g, root, before, after, expected) {
  let count = 0;
  for (const id of g.within(root, () => true)) {
    for (const input of Object.values(g.b[id].inputs)) {
      for (const value of input.slice(1)) {
        if (Array.isArray(value) && [4,5,6,7,8].includes(value[0]) && Number(value[1]) === before) {
          value[1] = String(after);
          count++;
        }
      }
    }
  }
  if (expected !== undefined) assert.equal(count, expected, `literal ${before} in ${root}`);
  return count;
}

function clamp(g, name, lo, hi) {
  const { n,v,lt,gt,set,branch } = vocabulary(g);
  return [branch(lt(v(name),n(lo)), [set(name,n(lo))]), branch(gt(v(name),hi()),[set(name,hi())])];
}

function flag(g) {
  const roots = Object.keys(g.b).filter(id => g.b[id].opcode === 'event_whenflagclicked');
  assert.equal(roots.length, 1); return roots[0];
}

// A control block's subtree, excluding its following sibling commands.
function own(g, id, test) {
  const children=Object.values(g.b[id].inputs).flatMap(input=>input.slice(1)).filter(x=>typeof x==='string');
  return [id,...walk(g.b,children)].filter(k=>test(g.b[k],k));
}

function buildRenderer(project) {
  const g = new Graph(project,'pen-scrollbars-renderer','TextRenderer'), b = g.b;
  const { n,s,v,a,add,sub,mul,div,eq,gt,lt,and,not,round,length,set,call,branch } = vocabulary(g);
  const I = 'scroll scan row', L = 'scroll row width', POS = 'scroll thumb start';
  for (const name of [I,L,POS]) g.gen.addVar('TextRenderer',name,0);

  // Measure true list extents rather than wrapping/mutating the source text.
  // The renderer measures the largest row in each panel, including offscreen rows.
  const measure = g.define('scroll measure');
  const totalRows = p => p.list === 'Names' ? sub(g.len('Names'),v('vskip')) : g.len(p.list);
  const rowLength = p => p.list === 'Names'
    ? add(add(length(g.item('Names',v(I))),n(3)),length(g.item('Show',v(I))))
    : length(g.item(p.list,v(I)));
  const commands = [branch(eq(g.item('Names',n(1)),s('__name__')),[set('vskip',n(1))],[set('vskip',n(0))])];
  for (const p of panes) {
    const metrics=[];
    if (p.base === 0) {
      metrics.push(set(p.max,n(0)),set(I,p.list === 'Names' ? add(v('vskip'),n(1)) : n(1)),
        g.repeat(totalRows(p),[
          set(L,rowLength(p)),branch(gt(v(L),v(p.max)),[set(p.max,v(L))]),g.change(I,1),
        ]),set(p.max,sub(v(p.max),n(p.visible))));
    } else metrics.push(set(p.max,sub(totalRows(p),n(p.visible))));
    metrics.push(branch(lt(v(p.max),n(0)),[set(p.max,n(0))]),
      ...clamp(g,p.offset,p.base,()=>add(v(p.max),n(p.base))),
      set(p.thumb,round(div(mul(n(p.span),n(p.visible)),add(n(p.visible),v(p.max))))),
      branch(lt(v(p.thumb),n(12)),[set(p.thumb,n(12))]));
    commands.push(branch(eq(v(EXPANDED),n(p.mode)),metrics));
  }
  g.body(measure,commands);

  const bar = 'paint scrollbar %s %s %s %s %s %s %s %s %s';
  const def = g.define(bar,['x','y','dx','dy','span','maximum','offset','thumb','axis']);
  const pen = (op, inputs = {}) => g.block('pen_'+op, inputs);
  const color = value => pen('setPenColorToColor',{COLOR:[1,[9,value]]});
  const go = (x,y) => g.block('motion_gotoxy',{X:g.rep(x),Y:g.rep(y)});
  const point = distance => [add(a('x'),mul(a('dx'),distance())),add(a('y'),mul(a('dy'),distance()))];
  g.body(def,[
    set(POS,n(0)),branch(gt(a('maximum'),n(0)),[set(POS,div(mul(sub(a('span'),a('thumb')),a('offset')),a('maximum')))]),
    pen('penUp'),color(TRACK),pen('setPenSizeTo',{SIZE:n(5)}),
    go(a('x'),a('y')),pen('penDown'),go(...point(()=>a('span'))),pen('penUp'),
    color(THUMB),branch(eq(v(DRAG),a('axis')),[color(ACTIVE)]),
    go(...point(()=>v(POS))),pen('penDown'),go(...point(()=>add(v(POS),a('thumb')))),pen('penUp'),
  ]);

  // Four small corner strokes; the expanded view uses inward-facing corners.
  const icon='paint console icon %s %s %s';
  const iconDef=g.define(icon,['x','y','expanded']);
  const stroke=points=>[pen('penUp'),go(add(a('x'),n(points[0][0])),add(a('y'),n(points[0][1]))),
    pen('penDown'),...points.slice(1).map(([x,y])=>go(add(a('x'),n(x)),add(a('y'),n(y)))),pen('penUp')];
  const corners=inward=>[-1,1].flatMap(dx=>[-1,1].flatMap(dy=>stroke(inward
    ? [[dx*4.5,dy*1.5],[dx*1.5,dy*1.5],[dx*1.5,dy*4.5]]
    : [[dx*1.5,dy*4.5],[dx*4.5,dy*4.5],[dx*4.5,dy*1.5]])));
  g.body(iconDef,[color('#858585'),pen('setPenSizeTo',{SIZE:n(1.4)}),branch(eq(a('expanded'),n(1)),corners(true),corners(false))]);

  const draw = g.proc('draw'), top = g.entries(draw), loops = top.filter(id => b[id].opcode==='control_repeat');
  assert.deepEqual(loops.map(id=>Number(b[id].inputs.TIMES[1][1])),[16,4,9]);
  const textProc = 'text %s %s %s %s %s', paramIds = JSON.parse(b[b[g.proc(textProc)].inputs.custom_block[1]].mutation.argumentids);
  const textCalls = root => own(g,root,x=>x.opcode==='procedures_call'&&x.mutation.proccode===textProc);
  const updateText = (id,width,offset) => {
    g.plug(id,paramIds[3],n(width)); g.plug(id,paramIds[4],g.rep(v(offset)));
  };
  for (const [loop,p] of [[loops[0],CY],[loops[1],VY],[loops[2],OY]]) g.plug(loop,'TIMES',n(p.visible));
  const codeCall = textCalls(loops[0]).find(id=>Number(b[id].inputs[paramIds[3]]?.[1]?.[1])===44);
  assert(codeCall); updateText(codeCall,CX.visible,CX.offset);

  // Make selection and caret respect the new right/bottom clipping bounds.
  literal(g,loops[0],57,49,3);
  const caret = top.at(-1); assert.equal(b[caret].opcode,'control_if');
  literal(g,caret,16,CY.visible,1); literal(g,caret,44,CX.visible,1);

  const varCall = textCalls(loops[1]); assert.equal(varCall.length,1);
  updateText(varCall[0],VX.visible,VX.offset);
  // The first line starts immediately below the panel heading, retaining
  // the existing 13-unit line pitch and leaving the scrollbar gutter clear.
  const rowY = p => sub(n(p.firstY),mul(v('ri'),n(13)));
  g.plug(varCall[0],paramIds[2],g.rep(rowY(VY)));
  const varBody = b[loops[1]].inputs.SUBSTACK[1], varTextStack = g.chain(b[varBody].inputs.SUBSTACK[1]);
  assert.equal(varTextStack.length,3); assert.equal(b[varTextStack[1]].opcode,'control_if');
  g.sub(varBody,[varTextStack[0],varTextStack[2]]); // no 26-char ellipsis truncation
  const outputCall = textCalls(loops[2]); assert.equal(outputCall.length,1);
  updateText(outputCall[0],OX.visible,OX.offset);
  g.plug(outputCall[0],paramIds[2],g.rep(rowY(OY)));

  assert.equal(b[top[0]].opcode,'pen_clear');
  const normalEnd=top.indexOf(loops[2])+1;
  const fullRow=()=>add(v('outpage'),v('ri'));
  const fullBody=[set('ri',n(0)),g.repeat(n(FY.visible),[
    branch(not(gt(fullRow(),g.len('Output'))),[call(textProc,g.item('Output',fullRow()),n(FX.x),rowY(FY),n(FX.visible),v(FX.offset))]),g.change('ri',1),
  ])];
  // Same status strip in both modes. The hidden editor, variables and caret
  // are not painted at all in the expanded console mode.
  g.body(draw,[top[0],call('scroll measure'),
    branch(eq(v(EXPANDED),n(1)),fullBody,top.slice(1,normalEnd)),
    ...top.slice(normalEnd,-1),branch(eq(v(EXPANDED),n(0)),[caret]),
    ...panes.map(p=>branch(and(eq(v(EXPANDED),n(p.mode)),gt(v(p.max),n(0))),[call(bar,
      n(p.x),n(p.y),n(p.dx),n(p.dy),n(p.span),v(p.max),sub(v(p.offset),n(p.base)),v(p.thumb),n(p.axis))])),
    branch(eq(v(EXPANDED),n(1)),[call(icon,n(ICON_X),n(FULL_ICON_Y),n(1))],[call(icon,n(ICON_X),n(ICON_Y),n(0))]),
  ]);
  return sweep(g.t);
}

function buildController(project) {
  const g = new Graph(project,'pen-scrollbars-controller','Controller'), b = g.b;
  const { n,s,v,a,add,sub,mul,div,eq,gt,lt,and,or,not,abs,round,set,call,branch } = vocabulary(g);
  const M = 'scroll mouse position', T = 'scroll usable track', START = 'scroll thumb origin';
  for (const name of [GRIP,M,T,START]) g.gen.addVar('Controller',name,0);
  const position = p => p.dx ? sub(v('ux'),n(p.x)) : sub(n(p.y),v('uy'));
  const hit = p => and(eq(v(EXPANDED),n(p.mode)),and(gt(v(p.max),n(0)),and(
    lt(abs(p.dx ? sub(v('uy'),n(p.y)) : sub(v('ux'),n(p.x))),n(5)),
    and(not(lt(position(p),n(-4))),not(gt(position(p),n(p.span+4)))),
  )));
  const drag = g.define('scroll drag');
  g.body(drag,panes.map(p => branch(eq(v(DRAG),n(p.axis)),[
    set(M,sub(position(p),v(GRIP))),set(T,sub(n(p.span),v(p.thumb))),
    branch(and(gt(v(T),n(0)),gt(v(p.max),n(0))),[
      ...clamp(g,M,0,()=>v(T)),
      set(p.offset,add(n(p.base),round(div(mul(v(M),v(p.max)),v(T))))),
    ],[set(p.offset,n(p.base))]),set('dirty',n(1)),
  ])));

  const begin = g.define('scroll begin');
  g.body(begin,[set(DRAG,n(0)),...panes.map(p=>branch(and(eq(v(DRAG),n(0)),hit(p)),[
    set(DRAG,n(p.axis)),set('dragSel',n(0)),set(M,position(p)),
    set(START,n(0)),branch(gt(v(p.max),n(0)),[
      set(START,div(mul(sub(n(p.span),v(p.thumb)),sub(v(p.offset),n(p.base))),v(p.max))),
    ]),set(GRIP,div(v(p.thumb),n(2))),
    branch(and(not(lt(v(M),v(START))),not(gt(v(M),add(v(START),v(p.thumb))))),[set(GRIP,sub(v(M),v(START)))]),
    call('scroll drag'),
  ]))]);

  const toggle=g.define('toggle console view');
  const bottom=p=>sub(g.len('Output'),n(p.visible-1));
  g.body(toggle,[set(DRAG,n(0)),set('dragSel',n(0)),
    branch(eq(v(EXPANDED),n(0)),[
      set(SAVED_PAGE,v('outpage')),set(SAVED_X,v('ohscroll')),set(SAVED_FOLLOW,n(0)),
      branch(not(lt(v('outpage'),bottom(OY))),[set(SAVED_FOLLOW,n(1))]),
      set(EXPANDED,n(1)),set(ROWS,n(FY.visible)),
      branch(eq(v(SAVED_FOLLOW),n(1)),[set('outpage',bottom(FY))]),switchBackdrop(g,FULL_BACKDROP),
    ],[
      set(EXPANDED,n(0)),set(ROWS,n(OY.visible)),set('outpage',v(SAVED_PAGE)),set('ohscroll',v(SAVED_X)),
      branch(eq(v(SAVED_FOLLOW),n(1)),[set('outpage',bottom(OY))]),switchBackdrop(g,BACKDROP),
    ]),branch(lt(v('outpage'),n(1)),[set('outpage',n(1))]),set('dirty',n(1))]);

  const iconHit=()=>and(lt(abs(sub(v('ux'),n(ICON_X))),n(7)),or(
    and(eq(v(EXPANDED),n(0)),lt(abs(sub(v('uy'),n(ICON_Y))),n(7))),
    and(eq(v(EXPANDED),n(1)),lt(abs(sub(v('uy'),n(FULL_ICON_Y))),n(7))),
  ));

  // Scrollbar drags must never activate code selection or move the editing caret.
  const click = g.proc('click'), oldClick = g.entries(click);
  literal(g,click,-116,-104,1);
  g.body(click,[branch(iconHit(),[call('toggle console view')],[call('scroll begin'),
    branch(and(eq(v(DRAG),n(0)),or(eq(v(EXPANDED),n(0)),or(lt(v('uy'),n(-118)),gt(v('uy'),n(118))))),oldClick)])]);
  const dragTo = g.proc('dragTo'); g.body(dragTo,[branch(gt(v(DRAG),n(0)),[call('scroll drag')],
    [branch(eq(v(EXPANDED),n(0)),g.entries(dragTo))])]);
  const drop = g.proc('dropDrag'); g.body(drop,[...g.entries(drop),branch(gt(v(DRAG),n(0)),[set(DRAG,n(0)),set('dirty',n(1))])]);
  literal(g,g.proc('keepCursor'),44,CX.visible,2);
  literal(g,g.proc('reveal'),15,CY.visible-1,2);

  // Existing hover + Up/Down keyboard controls remain in sync with the viewport.
  const scroll = g.proc('scrollone %s %s');
  for (const [zone,p] of [[2,OY],[1,VY],[3,CY]]) {
    // Bounds are recomputed from the live list, not stale scrollbar metrics.
    const max = () => sub(g.len(p.list),p===OY ? sub(v(ROWS),n(1)) : p.list==='Names' ? add(n(p.visible-1),v('vskip')) : n(p.visible-1));
    const cmd = [g.block('data_changevariableby',{VALUE:g.rep(a('dir'))},g.gen.VARF(p.offset)),
      branch(gt(v(p.offset),max()),[set(p.offset,max())]),branch(lt(v(p.offset),n(1)),[set(p.offset,n(1))]),set('dirty',n(1))];
    if (p.list==='Names') cmd.unshift(branch(eq(g.item('Names',n(1)),s('__name__')),[set('vskip',n(1))],[set('vskip',n(0))]));
    const existing = g.entries(scroll).find(id=>own(g,id,k=>k.opcode==='data_changevariableby'&&k.fields.VARIABLE?.[0]===p.offset).length);
    assert(existing); g.sub(existing,cmd);
  }

  // In the enlarged read-only output view, arrows scroll the console and
  // text keys cannot modify the editor hidden beneath it.
  const xScroll='scroll console x %s';
  g.body(g.define(xScroll,['dir']),[g.block('data_changevariableby',{VALUE:g.rep(a('dir'))},g.gen.VARF('ohscroll')),
    ...clamp(g,'ohscroll',0,()=>v(FX.max)),set('dirty',n(1))]);
  for(const [id,k] of Object.entries(b).filter(([,k])=>k.opcode==='event_whenkeypressed')){
    const key=k.fields.KEY_OPTION[0], old=g.entries(id);
    const vertical=key==='up arrow'||key==='down arrow', horizontal=key==='left arrow'||key==='right arrow';
    if(vertical||horizontal){
      const dir=(key==='up arrow'||key==='left arrow')?-1:1;
      g.body(id,[branch(eq(v(EXPANDED),n(1)),[vertical?call('scrollone %s %s',n(2),n(dir)):call(xScroll,n(dir))],old)]);
    }else g.body(id,[branch(eq(v(EXPANDED),n(0)),old)]);
  }
  const keypoll=g.proc('keypoll'); g.body(keypoll,[branch(eq(v(EXPANDED),n(0)),g.entries(keypoll))]);

  // Help lines are logical lines too; the help panel can now scroll horizontally.
  g.body(g.proc('hwrap %s'),[g.add('Output',a('text'))]);
  const help = g.proc('help');
  const lines = g.entries(help); assert.equal(b[lines[0]].opcode,'data_deletealloflist');
  for (const id of lines) if (b[id].mutation?.proccode==='hwrap %s') {
    const input=Object.values(b[id].inputs)[0];
    if (input[1]?.[1]==='Output wraps at 26 cols') input[1][1]='Drag bars to scroll panels';
  }
  g.body(help,[lines[0],set('outpage',n(1)),set('ohscroll',n(0)),...lines.slice(1)]);
  return sweep(g.t);
}

function buildOutput(project) {
  const g = new Graph(project,'pen-scrollbars-output'), b = g.b;
  const { n,s,v,a,sub,add,eq,gt,lt,and,or,not,letter,length,join,set,branch,until } = vocabulary(g);
  const follow='scroll output follow'; g.gen.addVar('Interpreter',follow,0);
  const log=g.proc('log %s');
  const old = g.entries(log); assert(old.some(id=>b[id].opcode==='control_repeat'));
  const nl=s('\n');
  // Split only at actual newlines, and use a fast path for the common single-line print.
  // Preserve empty lines, including a final empty row after a trailing newline.
  g.body(log,[
    set(follow,n(0)),branch(and(not(or(eq(v(DRAG),n(OY.axis)),eq(v(DRAG),n(FY.axis)))),not(lt(v('outpage'),sub(g.len('Output'),sub(v(ROWS),n(1)))))),[set(follow,n(1))]),
    branch(g.contains(a('message'),nl),[
      set('lj',n(1)),set('lt',s('')),
      g.repeat(length(a('message')),[set('lch',letter(v('lj'),a('message'))),
        branch(eq(v('lch'),nl),[g.add('Output',v('lt')),set('lt',s(''))],[set('lt',join(v('lt'),v('lch')))]),g.change('lj',1)]),
      g.add('Output',v('lt')),
    ],[g.add('Output',a('message'))]),
    until(not(gt(g.len('Output'),n(2000))),[
      g.del('Output',n(1)),branch(gt(v('outpage'),n(1)),[g.change('outpage',-1)]),
    ]),set('otgt',sub(g.len('Output'),sub(v(ROWS),n(1)))),
    branch(lt(v('otgt'),n(1)),[set('otgt',n(1))]),
    branch(eq(v(follow),n(1)),[set('outpage',v('otgt'))]),
    branch(lt(v('outpage'),n(1)),[set('outpage',n(1))]),set('dirty',n(1)),
  ]);

  // New run starts with a fresh variable/output viewport.
  const run=g.hat('RUN'), top=g.entries(run);
  const varReset=top.find(id=>b[id].fields?.VARIABLE?.[0]==='varpage'); assert(varReset);
  g.body(run,top.flatMap(id=>id===varReset?[id,set('vhscroll',n(0)),set('ohscroll',n(0)),set(SAVED_PAGE,n(1)),set(SAVED_X,n(0)),set(SAVED_FOLLOW,n(1))]:[id]));
  // Execution-line auto reveal follows the reduced code viewport; don't rewrite
  // arbitrary 15 literals elsewhere in these very large interpreter procedures.
  for(const root of [run,g.proc('calluser %s %s %s')]) {
    const hits = g.within(root,k=>k.opcode==='operator_add' && Object.values(k.inputs).some(input=>input[1]?.[0]===12&&input[1]?.[1]==='page'));
    for(const id of hits) for(const value of Object.values(b[id].inputs)) if(Number(value[1]?.[1])===15 && value[1]?.[0]===4) value[1][1]=String(CY.visible-1);
  }
  return sweep(g.t);
}

module.exports = {
  id:'pen-scrollbars', after:[], writes:['ui.viewport','ui.scrollbars','console.logical-lines','console.expanded-view'],
  apply(project,entries) {
    addExpandedBackdrop(project,entries);
    const g = new Graph(project,'pen-scrollbars-stage','Stage');
    const defaults=[['vhscroll',0],['ohscroll',0],[DRAG,0],[EXPANDED,0],[ROWS,OY.visible],[SAVED_PAGE,1],[SAVED_X,0],[SAVED_FOLLOW,1]];
    for (const [name,val] of [...defaults,...panes.flatMap(p=>[[p.max,0],[p.thumb,p.span]])]) g.gen.addVar('Stage',name,val);
    const init=flag(g); g.body(init,[...g.entries(init).slice(0,-1),...defaults.map(([name,val])=>g.set(name,g.num(val))),switchBackdrop(g,BACKDROP),g.entries(init).at(-1)]);
    return { bars:panes.length, removedBlocks:buildRenderer(project)+buildController(project)+buildOutput(project),
      viewports:{code:[CX.visible,CY.visible],variables:[VX.visible,VY.visible],output:[OX.visible,OY.visible],expandedOutput:[FX.visible,FY.visible]}, console:'logical lines, no fixed-column wrapping' };
  },
};
