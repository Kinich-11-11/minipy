'use strict';
const assert=require('node:assert/strict');
const {Graph,sweep}=require('../graph.cjs');
module.exports={id:'report-repairs-round6',apply(p){
 const g=new Graph(p,'report-repairs-round6'),b=g.b;
 const v=x=>g.v(x),a=x=>g.arg(x),n=x=>g.num(x),s=x=>g.text(x),eq=(x,y)=>g.op('equals',x,y),gt=(x,y)=>g.op('gt',x,y),and=(x,y)=>g.block('operator_and',{OPERAND1:[2,x],OPERAND2:[2,y]}),not=x=>g.block('operator_not',{OPERAND:[2,x]});
 const tok=i=>g.item('Tok',i),kind=i=>g.item('Kind',i);
 const repl=(l,i,x)=>g.block('data_replaceitemoflist',{INDEX:g.rep(i),ITEM:g.rep(x)},g.gen.LISTF(l));
 const push=x=>g.add('VStack',x),peek=()=>g.item('VStack',g.len('VStack')),drop=()=>g.del('VStack',s('last')),pop=x=>[g.set(x,peek()),drop()];
 const replace=(id,seq)=>{const parent=b[id].parent,tail=b[id].next;assert(parent);if(b[parent].next===id)g.body(parent,[...seq,...g.chain(tail)]);else{const slot=Object.keys(b[parent].inputs).find(k=>b[parent].inputs[k][1]===id);assert(slot);g.sub(parent,[...seq,...g.chain(tail)],slot);}};
 const before=(id,seq)=>replace(id,[...seq,id]),after=(id,seq)=>g.body(id,[...seq,...g.chain(b[id].next)]);
 // A formatting callback may recursively run .format(), destroying the
 // caller's field scanner, binding tables and automatic field number.
 // Snapshot only at user rendering calls, not every ordinary method call.
 const registers=Object.values(g.t.variables).map(x=>x[0]).filter(x=>/^(sf|fw|z736)/.test(x));
 const printRegisters=['printbuf','psep','pendnl','pendtxt','pi','plo','phi','ppi','pps','ppst','ppn','prpass','prstore','pstart','psepi','pendi'];
 for(const x of printRegisters)if(!registers.includes(x))registers.push(x);
 const lists=['FmtV','FmtT','FmtK','Comma'];
 const index='render callback save index';g.gen.addVar('Interpreter',index,0);
 for(const l of lists)g.gen.addList('Interpreter','Render saved '+l,[]);
 const save=registers.map(x=>push(v(x))),restore=[];
 for(const l of lists){save.push(push(g.len(l)),g.set(index,n(1)),g.repeat(g.len(l),[g.add('Render saved '+l,g.item(l,v(index))),g.change(index,1)]));}
 for(const l of [...lists].reverse())restore.push(g.clear(l),...pop(index),g.repeat(v(index),[g.block('data_insertatlist',{INDEX:n(1),ITEM:g.rep(g.item('Render saved '+l,g.len('Render saved '+l)))},g.gen.LISTF(l)),g.del('Render saved '+l,s('last'))]));
 for(const x of [...registers].reverse())restore.push(...pop(x));
 const render='protected rendering callback %s %s %s %s';
 g.body(g.define(render,['inst','meth','lo','hi']),[...save,g.call('callmeth %s %s %s %s',a('inst'),a('meth'),a('lo'),a('hi')),...restore]);
 for(const [id,x] of Object.entries(b)){
   if(x.mutation?.proccode!=='callmeth %s %s %s %s'||x.opcode!=='procedures_call')continue;
   const args=JSON.parse(x.mutation.argumentids).map(k=>x.inputs[k]);
   if(Array.isArray(args[1][1])&&['__repr__','__str__','__format__'].includes(args[1][1][1]))replace(id,[g.call(render,...args)]);
 }
 // Constructor argument evaluation re-tokenizes the original line,
 // losing methodcall2's synthetic receiver token. Restore it after any
 // reentrant argument evaluation before assigning a mutated sequence.
 for(const id of ['bproced_1akryhehz','v5:Interpreter:1497']){
   before(id,[push(tok(a('lo'))),push(kind(a('lo')))]);
   after(id,[repl('Kind',a('lo'),peek()),drop(),repl('Tok',a('lo'),peek()),drop()]);
 }
 // Register the standard OSError subclass family in the same parallel
 // class tables and exception registry used for builtin exceptions.
 const exceptions=[['ConnectionError','OSError'],['BrokenPipeError','ConnectionError'],['ConnectionAbortedError','ConnectionError'],['ConnectionRefusedError','ConnectionError'],['ConnectionResetError','ConnectionError'],['TimeoutError','OSError']];
 after('bdataad_pxvdr4wf3',exceptions.flatMap(([name,parent])=>[g.add('ClsMro',s(name))]));
 after('bdataad_pxu2uvkbz',exceptions.flatMap(([name,parent])=>[g.add('ClsName',s(name)),g.add('ClsPar',s(parent))]));
 Object.values(g.t.lists).find(x=>x[0]==='ExcNames')[1].push(...exceptions.map(x=>x[0]));
 // The argument evaluator is allowed to construct objects of its own.
 // Rebuild the outer constructor's target from its stable procedure
 // argument instead of using the nested call's cfull/iid scratch values.
 const join=(x,y)=>g.block('operator_join',{STRING1:g.rep(x),STRING2:g.rep(y)});
 const add=(x,y)=>g.op('add',x,y);
 const ctorTarget=()=>join(a('fn'),s('.__init__'));
 before('bwr_oehgnfh4z',[g.set('iid',g.item('ExCtorId',g.len('ExCtorId'))),g.set('cfull',ctorTarget())]);
 // An explicit constructor receiver is bound by calluser AFTER argument
 // evaluation. Keyword expressions must see the calling method's self.
 for(const id of ['bwr_oehgnfh4z','bwr_oei2kpns5','bdatase_skpzc4b0n','bproced_skq12vwxm'])replace(id,[]);
 before('bwr_oemlvu5ux',[g.add('Method receiver stack',v('iid')),g.add('Method call depth',add(v('cdepth'),n(1))),g.add('Method call name',ctorTarget())]);
 after('bwr_oemlvu5ux',['Method receiver stack','Method call depth','Method call name'].map(l=>g.del(l,s('last'))));
 // A log argument is one Python logical string; preserve empty logical
 // lines, including the one after a terminal newline, without adding an
 // extra empty line when a 26-character display wrap precedes a newline.
 const wrapped='log line wrapped';g.gen.addVar('Interpreter',wrapped,0);
 const or=(x,y)=>g.block('operator_or',{OPERAND1:[2,x],OPERAND2:[2,y]});
 const logEmpty=()=>or(not(eq(v('lt'),s(''))),eq(v(wrapped),n(0)));
 after('xpG.3l]_ijaT+rmG054U',[g.set(wrapped,n(0))]);
 replace('bdataad_5z6202yzj',[g.branch(logEmpty(),[g.add('Output',v('lt'))]),g.set(wrapped,n(0))]);
 after('EghwO2{0]JHqkavnQCBD',[g.set(wrapped,n(1))]);
 g.plug('iQ5Zd[]bIl9@,~t}]^f;','CONDITION',[2,logEmpty()]);
 // Only the tokenizer's operator/identifier kinds may act as syntax.
 // This prevents quoted `for`, `:`, and delimiter values from entering
 // comprehension or dictionary parsing branches.
 const guard=(id,cond)=>g.plug(id,'CONDITION',[2,and(cond,b[id].inputs.CONDITION[1])]);
 for(const [ids,i] of [
   [['bcontro_45y0cravs'],'dgi'],[['bcontro_9c5q123fi'],'dck'],
   [['bcontro_3hxz7mnpa','bcontro_3i47duotk','bcontro_3ickdopnt'],'ck'],
   [['bcontro_b4ljc3n8w','bcontro_b4vsqbjkg','bcontro_b0by0u6nd','bcontro_b0lweesy5','bcontro_aqassualu','bcontro_aqktri8ie','bcontro_arxum0hlp','bcontro_as7kv1dit','bcontro_asfm0d0at'],'cci'],
   [['bcontro_x270uu91t','bcontro_x2hz2y0pp','bcontro_x2qvgghtl','bcontro_x2wivq0ki'],'gxscan'],
   [['bcontro_13c7uinqm','bcontro_13j1p05w4'],'fk'],
 ])for(const id of ids)guard(id,not(eq(kind(v(i)),s('S'))));
 for(const id of ['bcontro_zm8b0z2b','bcontro_zrw5t2xh'])guard(id,not(eq(v('eopK'),s('S'))));
 return {removed:sweep(g.t),renderRegisters:registers.length};
}};
