'use strict';
const fs=require('node:fs');
const {session,oracle}=require('./run.cjs');
const cases=require('./repair-boundaries.json');
const [archive,output]=process.argv.slice(2);
console.log=console.warn=()=>{};
(async()=>{
  const sess=await session(archive),runs=[];
  try{
    for(const c of cases){
      const result=sess.run(c,oracle(c));
      runs.push({name:c.name,...result});
      console.error(`${c.name}: ${result.pass?'PASS':'FAIL'}`);
    }
  }finally{sess.vm.quit();}
  fs.writeFileSync(output,JSON.stringify(runs,null,2)+'\n');
  process.exit(runs.every(x=>x.pass)?0:1);
})().catch(e=>{console.error(e);process.exit(2)});
