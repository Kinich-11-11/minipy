'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {session,oracle}=require('./run.cjs');
const ids=[3,4,10,17,21,28,47,49,51,56,59,64,65,68,71];
const [archive,reportPath,resultPath]=process.argv.slice(2);
assert(archive&&reportPath&&resultPath,'deepseek15.cjs <sb3> <original report.md> <result.json>');
console.log=console.warn=()=>{};
const report=fs.readFileSync(reportPath,'utf8');
const cases=ids.map(id=>{
  const num=String(id).padStart(3,'0');
  const match=report.match(new RegExp('^### '+num+' ·[^\\n]*[\\s\\S]*?```python\\n([\\s\\S]*?)\\n```','m'));
  assert(match,'missing original test '+num);
  return {id,name:'DeepSeek-'+num,code:match[1]};
});
(async()=>{
  const runs=[];
  for(const c of cases){
    const expected=oracle(c),sess=await session(archive);
    try{
      const result=sess.run(c,expected);
      runs.push({id:c.id,...result});
      console.error(`${c.name}: ${result.pass?'PASS':'FAIL'} (${result.ms} ms)`);
    }finally{sess.vm.quit();}
  }
  fs.writeFileSync(resultPath,JSON.stringify(runs,null,2)+'\n');
  console.error(`${runs.filter(x=>x.pass).length}/${runs.length}`);
  process.exit(runs.every(x=>x.pass)?0:1);
})().catch(e=>{console.error(e);process.exit(2)});
