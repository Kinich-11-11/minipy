const fs=require('fs');
const f='<dev>/scratch/ai/minipython/_work/v41/build41.js';
const body=fs.readFileSync(f,'utf8');
const tail=fs.readFileSync('<dev>/scratch/ai/minipython/_work/v41/tail.txt','utf8');
if(!body.trimEnd().endsWith('];')) throw new Error('unexpected tail: '+body.trimEnd().slice(-80));
fs.writeFileSync(f, body.trimEnd()+'
'+tail);
console.log('appended '+tail.split('
').length+' lines; total now '+fs.readFileSync(f,'utf8').split('
').length);
