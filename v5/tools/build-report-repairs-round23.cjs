'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {zipRead,zipWrite}=require('../../_work/sb3lib.js');
const {validate}=require('../validate.cjs');
const [input,output,...mods]=process.argv.slice(2);
assert(input&&output&&mods.length,'Usage: node v5/tools/build-report-repairs-round23.cjs input.sb3 output.sb3 patch.cjs [...patch.cjs]');
assert.notEqual(path.resolve(input),path.resolve(output));
const H=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(H(fs.readFileSync(input)),'0e7965a3f0c468916f9d02a01834b582d5529b97c59739a284d11570f8f77376','Round 23 requires exact Round 22');
const entries=zipRead(input);
const e=entries.find(t=>t.name==='project.json');
const project=JSON.parse(e.data);
const reports=[];
for(const mod of mods){
 const patch=require(path.resolve(mod));
 assert(typeof patch.apply==='function',mod);
 const r=patch.apply(project);
 validate(project,entries);
 reports.push({file:path.basename(mod),report:r});
}
project.meta.agent='MiniPy v5.4 / Round 23';
e.data=Buffer.from(JSON.stringify(project));
zipWrite(entries,output);
console.log(JSON.stringify({sha256:H(fs.readFileSync(output)),patches:reports},null,2));
