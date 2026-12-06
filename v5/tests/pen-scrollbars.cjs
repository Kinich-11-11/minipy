'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'), fs=require('node:fs');
const VM=require(process.env.MINIPY_VM || path.resolve(__dirname,'../../_work/vm5300/node_modules/scratch-vm'));
const archive=process.argv[2] || path.resolve(__dirname,'../../MiniPy_v5.4_scrollbars.sb3');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const quiet={log:console.log,warn:console.warn};
console.log=console.warn=()=>{};

async function main(){
  const vm=new VM(), runtime=vm.runtime;
  try {
    await vm.loadProject(fs.readFileSync(archive));
    const stageTarget=runtime.getTargetForStage();
    const stage=Object.fromEntries(Object.values(stageTarget.variables).map(x=>[x.name,x]));
    const get=n=>stage[n].value, set=(n,x)=>{stage[n].value=x;};
    const paths=[], texts=[]; let color='', down=false, pos=null;
    function hook(op,fn){const orig=runtime._primitives[op];assert(orig,op);runtime._primitives[op]=(args,util)=>{if(util.target.getName()==='TextRenderer')fn(args);return orig(args,util);};}
    hook('pen_clear',()=>{paths.length=0;texts.length=0;});
    hook('pen_setPenColorToColor',a=>{color=String(a.COLOR);});
    hook('pen_penDown',()=>{down=true;}); hook('pen_penUp',()=>{down=false;});
    hook('motion_gotoxy',a=>{const next=[+a.X,+a.Y];if(down&&pos)paths.push({color,from:pos,to:next});pos=next;});
    hook('procedures_call',a=>{if(a.mutation.proccode==='text %s %s %s %s %s')texts.push(JSON.parse(a.mutation.argumentids).map(k=>a[k]));});
    vm.start();vm.greenFlag();await sleep(300);
    const original='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.repeat(3);
    set('Code',Array.from({length:40},(_,i)=>`${i+1} ${original}`));
    set('Names',['__name__',...Array.from({length:12},(_,i)=>`value_${i+1}`)]);
    set('Show',['__main__',...Array.from({length:12},()=>original)]);
    set('Output',Array.from({length:30},(_,i)=>`${i+1} ${original}`));
    for(const key of ['page','varpage','outpage','selected'])set(key,1);
    for(const key of ['hscroll','vhscroll','ohscroll'])set(key,0);
    set('dirty',1); await sleep(250);

    const axes=[
      ['code-x','hscroll',-201,-113,1,0,250,0,68],
      ['code-y','page',56,103,0,-1,210,1,25],
      ['vars-x','vhscroll',74,34,1,0,141,0,95],
      ['vars-y','varpage',222,98,0,-1,58,1,8],
      ['out-x','ohscroll',74,-113,1,0,141,0,87],
      ['out-y','outpage',222,9,0,-1,116,1,21],
    ];
    // All tracks and thumbs are real pen strokes, not backdrop artwork.
    const tracks=()=>paths.filter(p=>p.color==='#ededed');
    const thumbs=()=>paths.filter(p=>['#c8c8c8','#b8b8b8'].includes(p.color));
    assert.equal(tracks().length,6,'six painted tracks');
    assert.equal(thumbs().length,6,'six painted thumbs');
    // Read the actual render calls, not just declared viewport dimensions.
    const rightRows=()=>[...new Set(texts.filter(t=>+t[1]===74).map(t=>+t[2]))].sort((a,b)=>b-a);
    assert.deepEqual(rightRows(),[96,83,70,57,12,-1,-14,-27,-40,-53,-66,-79,-92],'first lines directly below headings; 4 and 9 visible rows');
    const mouse=(x,y,isDown)=>vm.postIOData('mouse',{x:x+240,y:180-y,canvasWidth:480,canvasHeight:360,isDown});
    const tap=async(x,y)=>{mouse(x,y,true);await sleep(90);mouse(x,y,false);await sleep(110);};
    const backdrop=()=>stageTarget.getCostumes()[stageTarget.currentCostume].name;
    for(const [id,offset,x,y,dx,dy,span,base,max] of axes){
      assert.equal(+get('scroll max '+id),max,id+' extent');
      const thumb=+get('scroll thumb '+id);const grip=Math.floor(thumb/2);
      mouse(x+dx*grip,y+dy*grip,true); await sleep(90);
      mouse(x+dx*(span+10),y+dy*(span+10),true); await sleep(110);
      assert.equal(+get(offset),max+base,id+' reaches end');
      mouse(x+dx*(span+10),y+dy*(span+10),false);await sleep(70);
      assert.equal(+get('scroll drag axis'),0,id+' releases');
      const first=texts.find(t=>+t[1]===(id.startsWith('code')?-201:74)&&+t[2]===(id.startsWith('code')?105:id.startsWith('vars')?96:12));
      assert(first,id+' visible text');assert(String(first[0]).includes(original),id+' full untruncated text');
      assert.equal(+first[3],id.startsWith('code')?43:24,id+' viewport width');
      if(dx)assert.equal(+first[4],max,id+' horizontal rendering offset');
      else assert(String(first[0]).startsWith(id==='vars-y'?'value_9':String(max+base)+' '),id+' first visible row');
      // The scrollbar must not alter the editor's current line or caret/selection.
      assert.equal(+get('selected'),1,id+' preserves selection');
    }

    // Toggle normal -> full panel using the real icon's mouse target.
    const normalOffsets={page:6,hscroll:5,varpage:3,vhscroll:8,outpage:4,ohscroll:7};
    for(const [k,v] of Object.entries(normalOffsets))set(k,v);set('dirty',1);await sleep(200);
    assert.equal(backdrop(),'desk');
    assert.equal(paths.filter(p=>p.color==='#858585').length,8,'normal maximize icon uses pen strokes');
    await tap(222,21);
    assert.equal(+get('console expanded'),1);assert.equal(+get('console visible rows'),16);
    assert.equal(backdrop(),'desk console','expanded central backdrop');
    assert.equal(tracks().length,2,'only expanded console bars are drawn');
    assert.equal(paths.filter(p=>p.color==='#858585').length,8,'minimize icon uses pen strokes');
    assert(!texts.some(t=>[-201,74].includes(+t[1])),'editor and variable content are not drawn');
    const expandedRows=()=>texts.filter(t=>+t[1]===-223);
    assert.deepEqual([...new Set(expandedRows().map(t=>+t[2]))],[96,83,70,57,44,31,18,5,-8,-21,-34,-47,-60,-73,-86,-99]);
    assert(expandedRows().every(t=>+t[3]===74));
    assert(String(expandedRows()[0][0]).startsWith('4 '));assert.equal(+expandedRows()[0][4],7);
    const fullAxes=[['full-out-x','ohscroll',-223,-115,1,0,437,0,37],['full-out-y','outpage',222,97,0,-1,204,1,14]];
    for(const [id,offset,x,y,dx,dy,span,base,max] of fullAxes){
      assert.equal(+get('scroll max '+id),max,id+' extent');
      const thumb=+get('scroll thumb '+id), grip=Math.round((span-thumb)*(+get(offset)-base)/max+thumb/2);
      mouse(x+dx*grip,y+dy*grip,true);await sleep(90);
      mouse(x+dx*(span+10),y+dy*(span+10),true);await sleep(110);
      assert.equal(+get(offset),base+max,id+' reaches end');
      mouse(x+dx*(span+10),y+dy*(span+10),false);await sleep(90);
      assert.equal(+get('scroll drag axis'),0,id+' releases');
    }
    const key=async k=>{vm.postIOData('keyboard',{key:k,isDown:true});await sleep(80);vm.postIOData('keyboard',{key:k,isDown:false});await sleep(80);};
    const originalCode=get('Code').slice(), selectedBefore=get('selected'), cursorBefore=get('cursor');
    await tap(-180,55);await key('a');await key('Enter');
    assert.deepEqual(get('Code'),originalCode,'expanded viewer does not modify hidden code');
    assert.equal(get('selected'),selectedBefore);assert.equal(get('cursor'),cursorBefore);
    await key('ArrowLeft');await key('ArrowUp');
    assert.equal(+get('ohscroll'),36,'expanded left key scrolls output');
    assert.equal(+get('outpage'),14,'expanded up key scrolls output');
    await tap(222,109);
    assert.equal(+get('console expanded'),0);assert.equal(+get('console visible rows'),9);
    assert.equal(backdrop(),'desk','close restores original backdrop');
    for(const [k,v] of Object.entries(normalOffsets))assert.equal(+get(k),v,'restore '+k);
    assert.equal(tracks().length,6,'original panel bars restored');

    // Shrinking content clamps all six offsets and hides every scrollbar.
    set('Code',['short']);set('Names',['__name__','n']);set('Show',['__main__','1']);set('Output',['short']);set('dirty',1);
    await sleep(200);
    for(const [id,offset,x,y,dx,dy,span,base] of axes){
      assert.equal(+get(offset),base,id+' clamps');assert.equal(+get('scroll thumb '+id),span,id+' full track');
      mouse(x+dx*Math.floor(span/2),y+dy*Math.floor(span/2),true);await sleep(70);
      assert.equal(+get('scroll drag axis'),0,id+' hidden bar does not accept clicks');
      mouse(x+dx*Math.floor(span/2),y+dy*Math.floor(span/2),false);await sleep(50);
    }
    assert.equal(tracks().length,0,'no visible scrollbar tracks');assert.equal(thumbs().length,0,'no visible scrollbar thumbs');

    const fixture=async (codeRows,codeWidth,varRows,varWidth,outRows,outWidth)=>{
      set('Code',Array(codeRows).fill('C'.repeat(codeWidth)));
      set('Names',['__name__',...Array.from({length:varRows},(_,i)=>String(i))]);
      set('Show',['__main__',...Array(varRows).fill('V'.repeat(varWidth-4))]);
      set('Output',Array(outRows).fill('O'.repeat(outWidth)));set('dirty',1);await sleep(200);
    };
    await fixture(15,43,4,24,9,24);
    assert.equal(tracks().length,0,'exact-fit content has no scrollbar');
    await fixture(15,44,4,25,9,25);
    assert.equal(tracks().length,3,'horizontal-only overflow draws three tracks');
    assert(tracks().every(p=>p.from[1]===p.to[1]),'horizontal only');
    await fixture(16,43,5,24,10,24);
    assert.equal(tracks().length,3,'vertical-only overflow draws three tracks');
    assert(tracks().every(p=>p.from[0]===p.to[0]),'vertical only');

    await tap(222,21);assert.equal(+get('console expanded'),1);
    set('Output',Array(16).fill('O'.repeat(74)));set('dirty',1);await sleep(200);
    assert.equal(tracks().length,0,'expanded viewport exact fit has no bars');
    set('Output',Array(16).fill('O'.repeat(75)));set('dirty',1);await sleep(200);
    assert.equal(tracks().length,1,'expanded horizontal-only overflow');assert.equal(tracks()[0].from[1],tracks()[0].to[1]);
    set('Output',Array(17).fill('O'.repeat(74)));set('dirty',1);await sleep(200);
    assert.equal(tracks().length,1,'expanded vertical-only overflow');assert.equal(tracks()[0].from[0],tracks()[0].to[0]);

    // Run the actual RUN broadcast while the console is expanded; the output
    // follows the active 16-row viewport and retains unwrapped logical lines.
    vm.stopAll();
    const long='0123456789'.repeat(7);
    const extra=Array.from({length:16},(_,i)=>String(i));
    set('Code',[`print('${long}')`,"print('first\\n\\nlast')","print('')",...extra.map(i=>`print('${i}')`)]);
    set('Output',[]);set('running',1);set('mode',0);set('ticket',1);set('stopreq',0);set('speed',1);set('error','');
    runtime.startHats('event_whenbroadcastreceived',{BROADCAST_OPTION:'RUN'});
    const timeout=Date.now()+30000;
    while(+get('running')&&Date.now()<timeout){runtime._step();await sleep(10);}
    assert.equal(+get('running'),0,'RUN finished');assert.equal(get('error'),'');
    assert.deepEqual(get('Output').map(String),[long,'first','','last','',...extra]);
    assert.equal(+get('outpage'),6,'expanded output follows the active viewport');
    quiet.log('PASS: normal/expanded pen icons, backdrop toggle, eight scrollbar paths, keyboard/mouse isolation, restoration, exact-fit and independent-axis visibility, and live RUN with unwrapped output.');
  }finally{vm.quit();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
