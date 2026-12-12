'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {session,oracle}=require('./run.cjs');
const [archive,manifest,report]=process.argv.slice(2);
if(!archive||!manifest||!report)throw Error('archive.sb3 source-cases.json report.json');
const cases=JSON.parse(fs.readFileSync(manifest,'utf8'));
console.log=console.warn=()=>{};
(async()=>{
 const work=await session(archive),results=[];
 try {
  for(const c of cases){
   try {
    const observed=work.run(c,oracle(c));
    results.push({group:c.group,name:c.name,sourceSha256:createHash('sha256').update(c.code).digest('hex'),...observed});
    console.error(c.group,c.name,observed.pass?'PASS':'FAIL',observed.ms,observed.error);
   } catch(e) {
    results.push({group:c.group,name:c.name,pass:false,harnessError:String(e)});
    console.error(c.group,c.name,'HARNESS',e.message);
   }
   fs.writeFileSync(report,JSON.stringify({sha256:work.sha256,results},null,2)+'\n');
  }
 } finally {work.vm.quit();}
 process.exitCode=results.every(r=>r.pass)?0:1;
})().catch(e=>{console.error(e);process.exitCode=2;});
