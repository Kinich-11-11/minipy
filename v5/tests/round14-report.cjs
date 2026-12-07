'use strict';
// Verify the actual programs, not just minimal reproducers, against the
// stdout frozen in the user's traceback report.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {session,oracle}=require('./run.cjs');
const [archive,report,selection,output]=process.argv.slice(2);
if(!archive||!report||!selection||!output)
  throw Error('round14-report.cjs ARCHIVE REPORT_MD CASE_NUMBERS OUTPUT_JSON');
const ids=new Set(selection.split(',').map(Number));
const sections=fs.readFileSync(report,'utf8').replace(/\r/g,'').split(/^## (?=\d+\. L)/m).slice(1);
const cases=sections.map(section=>{
  const [,num,name]=section.match(/^(\d+)\. L\d+ · (.+\.py)/);
  const code=section.match(/### 程序源码\n\n````python\n([\s\S]*?)\n````/)[1];
  const stdout=section.match(/### 预期输出（CPython）\n\n````text\n([\s\S]*?)\n````/)[1];
  return {num:+num,name,code,stdout};
}).filter(c=>ids.has(c.num));
if(cases.length!==ids.size)throw Error('Missing selected cases');
console.log=console.warn=()=>{};
(async()=>{
  const sess=await session(archive), results=[];
  try{
    for(const c of cases){
      const expected=oracle(c),result=sess.run(c,expected);
      results.push({num:c.num,name:c.name,sourceSha256:createHash('sha256').update(c.code).digest('hex'),...result});
      fs.writeFileSync(output,JSON.stringify({sha256:sess.sha256,results},null,2)+'\n');
      console.error(c.num,c.name,result.pass?'PASS':'FAIL',result.ms,result.error||'',JSON.stringify(result.pass?[]:result.out).slice(0,350));
    }
  }finally{sess.vm.quit()}
  process.exitCode=results.every(x=>x.pass)?0:1;
})().catch(e=>{console.error(e);process.exitCode=2});
