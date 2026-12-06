'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {readCases}=require('./round11-report.cjs');
const {session,oracle}=require('./run.cjs');

// Both interpreters use the host's local clock, but run at different times.
// Validate the clock against the actual RUN window and the date arithmetic
// against the printed timestamp, then compare every remaining output line.
const clock=/^现在: (\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})$/u;
const nextDate=/^一周后: (\d{4}-\d{2}-\d{2})$/u;
function compareClock(run,expected,started,ended) {
  if(!run.state.finished||!run.state.sourceIntact||
     Object.values(run.state.frames).some(n=>n!==0)||run.error!==expected.error) return false;
  const actual=run.out.slice(), wanted=expected.out.slice();
  const at=wanted.findIndex(line=>clock.test(line));
  if(at<0 || wanted.length!==actual.length || !nextDate.test(wanted[at+1])) return false;
  const match=clock.exec(actual[at]);
  if(!match||!nextDate.test(actual[at+1])) return false;
  const time=Date.parse(match[1]+'T'+match[2]);
  if(!Number.isFinite(time)||time<started-1000||time>ended+1000) return false;
  const date=new Date(match[1]+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+7);
  if(actual[at+1]!=='一周后: '+date.toISOString().slice(0,10)) return false;
  actual[at]=wanted[at];actual[at+1]=wanted[at+1];
  return JSON.stringify(actual)===JSON.stringify(wanted);
}

async function main(){
  const [archive,report,output,ids='008,020,024,039,057,058,080']=process.argv.slice(2);
  if(!output) throw Error('round13-report.cjs <archive.sb3> <report.md> <results.json> [ids,csv]');
  const all=readCases(report);
  process.env.MINIPY_MAX_MS||='600000';
  let result;
  for(const id of ids.split(',')){
    const c=all.get(id);
    if(!c)throw Error('Unknown case '+id);
    const expected=oracle(c),sess=await session(archive);
    try{
      const started=Date.now(),run=sess.run(c,expected),ended=Date.now();
      if(id==='008')run.pass=compareClock(run,expected,started,ended);
      result||={sha256:sess.sha256,maxMs:Number(process.env.MINIPY_MAX_MS),runs:[]};
      result.runs.push({id,name:c.name,sourceSha256:createHash('sha256').update(c.code).digest('hex'),
        comparison:id==='008'?'clock-window-and-exact':(id==='020'||id==='058'?'exception-and-exact':'exact'),
        ...run,expected,...(id==='008'?{clockWindow:{started,ended}}:{})});
      fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
      process.stdout.write(id+' '+(run.pass?'PASS':'FAIL')+' '+run.ms+'ms '+run.error+'\n');
    }finally{sess.vm.quit();}
  }
  return result.runs.every(run=>run.pass)?0:1;
}
console.log=console.warn=()=>{};
main().then(code=>process.exit(code),error=>{console.error(error);process.exit(2);});
