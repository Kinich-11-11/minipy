'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {session,oracle}=require('./run.cjs');
const {spawnSync}=require('node:child_process');
const [archive, reportPath, resultPath, selection]=process.argv.slice(2);
assert(archive && reportPath && resultPath && selection);
console.log=console.warn=()=>{};
const report=fs.readFileSync(reportPath,'utf8');
const cases=selection.split(',').map(Number).map(id=>{
  const num=String(id).padStart(3,'0');
  const m=report.match(new RegExp('^### '+num+' ·[^\\n]*[\\s\\S]*?```python\\n([\\s\\S]*?)\\n```','m'));
  assert(m,'missing original test '+num);
  return {id,name:'DeepSeek-'+num,code:m[1],...(id===14?{inputs:['5']}: {})};
});
function expected(c){
  if(!c.inputs)return oracle(c);
  const r=spawnSync(process.env.PYEXE||'python',['-X','utf8','-c',c.code],{encoding:'utf8',input:c.inputs.join('\n')+'\n',timeout:10000});
  assert(!r.error); const s=r.stdout.replace(/\r\n/g,'\n');
  return {out:s.replace(/\n$/,'').split('\n').flatMap(l=>l.match(/.{1,26}/gu)||['']),error:r.status===0?'':r.stderr.trimEnd().split(/\r?\n/).at(-1)};
}
// The original async programs print wall-clock elapsed time. Compare all
// deterministic output, including start/completion ordering and results,
// exactly; validate the measured time separately, rather than requiring
// an identical clock reading on two different interpreters.
function timingCheck(c,r,expectedResult){
  if(![5,11,20].includes(c.id))return null;
  function parse(lines){
    const blank=lines.indexOf('');
    const results=lines.findIndex((line,index)=>index>blank&&/^(Results:|结果:)/.test(line));
    if(blank<0||results<=blank+1)return null;
    const line=lines.slice(blank+1,results).join('');
    const match=line.match(/^(All tasks done, elapsed: |所有任务完成，耗时 )(\d+(?:\.\d+)?)s$/);
    return match&&{seconds:Number(match[2]),before:lines.slice(0,blank+1),after:lines.slice(results),label:match[1]};
  }
  const actual=parse(r.out),exp=parse(expectedResult.out);
  if(!actual||!exp)return {pass:false,reason:'missing elapsed time or results'};
  const correctOutput=JSON.stringify([actual.before,actual.after,actual.label])===JSON.stringify([exp.before,exp.after,exp.label]);
  return {pass:Boolean(correctOutput&&r.state.finished&&r.state.sourceIntact&&Object.values(r.state.frames).every(v=>v===0)&&!r.error&&actual.seconds>=2.75&&actual.seconds<=exp.seconds*4),actualSeconds:actual.seconds,expectedSeconds:exp.seconds,correctOutput};
}
(async()=>{
 const runs=[];
 for (const c of cases){
   const exp=expected(c),sess=await session(archive,process.env.MINIPY_PROFILE==='1');
   if(process.env.MINIPY_DEBUG==='1'||process.env.MINIPY_TRACE_SOURCE){
     const rt=sess.vm.runtime,orig=rt._primitives.procedures_call;
     rt._primitives.procedures_call=(args,util)=>{
       if(args.mutation.proccode==='fail %s'||(process.env.MINIPY_TRACE_SOURCE&&args.mutation.proccode==='execute')){
         const st=rt.getTargetForStage(),t=rt.targets.find(t=>t.getName()==='Interpreter');
         const vals=Object.fromEntries([...Object.values(st.variables),...Object.values(t.variables)].map(v=>[v.name,v.value]));
         if(args.mutation.proccode==='fail %s')console.error('FAIL TRACE', JSON.stringify({args,pc:vals.pc,src:vals.Src267?.[vals.pc-1],tok:vals.Tok,kind:vals.Kind,ev: String(vals.ev).slice(0,400),evtype:vals.evtype,fn:vals.FnStack,trail:util.thread.stack.slice(-30)}));
         else if(new RegExp(process.env.MINIPY_TRACE_SOURCE).test(vals.Src267?.[vals.pc-1]||''))console.error('STEP TRACE',JSON.stringify({pc:vals.pc,src:vals.Src267?.[vals.pc-1],fn:vals.FnStack,vars:Object.fromEntries(vals.Names.map((n,i)=>[n,(String(vals.Values[i]).slice(0,200)+':'+vals.Types[i])]).filter(([n])=>['c','p','parsers','text','pos','cur','r','fn','handler','wrapper','event','self','iterators','iterables','func','total','it','edge','flow','u','v','d','cap'].includes(n))),fin:vals.FinStart,finEnd:vals.FinEnd,finC:vals.FinC}));
       }
       return orig(args,util);
     };
   }
   try {const r=sess.run(c,exp),timing=timingCheck(c,r,exp);runs.push({id:c.id,...r,...(timing?{timing}:{})});fs.writeFileSync(resultPath,JSON.stringify(runs,null,2)+'\n');console.error(`${c.id}: ${r.pass?'PASS':timing?.pass?'PASS-TIMING':'FAIL'} ${r.ms}ms ${r.error} line=${r.line} ${JSON.stringify(r.out.slice(-4))}`);}
   finally{sess.vm.quit();}
 }
})().catch(e=>{console.error(e);process.exit(2)});
