'use strict';
const fs=require('node:fs');
const {session,oracle}=require('./run.cjs');
const [archive,out,selection]=process.argv.slice(2);
if(!archive||!out)throw Error('next-boundaries.cjs <sb3> <json>');
console.log=console.warn=()=>{};
const cases=[
 ['logical-line-comments','a = [\n  1, # first\n  # inside\n  2,\n  3\n]\nprint(a)'],
 ['recursive-format','def f(n):\n    if n==0:return "z"\n    return "({},{})".format(f(n-1),n)\nprint(f(4))'],
 ['tuple-readonly','a=[(1,2)]\na[0][1]=9'],
 ['tuple-mutable-child','a=([1],)\na[0].append(2)\nprint(a)'],
 ['chr-ord-latin1','print([ord(chr(i)) for i in [0,1,8,9,10,31,32,65,90,97,127,128,200,255]])'],
 ['open-missing','try:\n    with open("__minipy_regression_absent_file__.txt", "r", encoding="utf-8") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print("missing")'],
 ['virtual-file-exists','import os\nprint(os.path.exists("__minipy_regression_absent_file__.txt"))'],
 ['virtual-file-read','import os\nprint(os.path.exists("minipy-vfs-fixture.txt"))\nwith open("minipy-vfs-fixture.txt","r",encoding="utf-8") as f:\n    print(f.read())\n    print(len(f.read()))'],
 ['stdout-stream','import sys\nsys.stdout.write("left ")\nsys.stdout.flush()\nsys.stdout.write("right\\n")\nprint("done")'],
 ['function-identity','def make(v):\n    def f():return v\n    f.data=v\n    return f\na=make(3)\nb=make(4)\nprint(a(),b(),a.data,b.data)'],
 ['code-argcount','def f(a,b=0,*args,c=1,**kw):pass\nprint(f.__code__.co_argcount)'],
 ['closure-three-level','def a(x):\n    def b(y):\n        def c(z):return x+y+z\n        return c\n    return b\nprint(a(2)(3)(4))'],
 ['nested-varargs','def make(*xs):\n    def fn():return xs\n    return fn\na=make(1,2)\nb=make(3,4)\nprint(a(),b())'],
 ['finally-with-inner-call','def g():return 4\ndef f():\n    try:return g()\n    finally:print("finally")\nprint(f())'],
 ['stacked-decorators','def d1(f):\n    def w(x):return f(x)+1\n    return w\ndef d2(f):\n    def w(x):return f(x)*2\n    return w\n@d1\n@d2\ndef f(x):return x\nprint(f(3))'],
 ['recursive-dict-insert','d={}\ndef f(n):\n    if n in d:return d[n]\n    d[n]=1 if n==0 else f(n-1)+1\n    return d[n]\nprint(f(4),len(d))'],
 ['append-child-reference','rows=[]\nrow=[]\nrows.append(row)\nrow.append(1)\nx=rows[0]\nx.append(2)\nprint(rows,row)'],
 ['append-fresh-list','a=[]\na.append([1])\na.append([2])\nb=a[0]\nb[0]=9\nprint(a)'],
 ['chain-returned-reference','d={}\nd.setdefault("a",[]).append(1)\nd.setdefault("a",[]).append(2)\nprint(d)'],
 ['generator-bounded','def count():\n    n=0\n    while True:\n        yield n\n        n+=1\ndef doubled(it):\n    for x in it:yield x*2\ng=doubled(count())\nprint(next(g),next(g),next(g))'],
 ['unbound-str-method','def apply(f,s):return f(s)\nprint(apply(str.strip," hello "),apply(str.upper,"world"))'],
];
(async()=>{
 const runs=[];
 for(const [name,code] of cases){
   if(selection&&!selection.split(',').includes(name))continue;
   const c={name,code};
   const expected=name==='virtual-file-read'?{out:['True','hello virtual file','0'],error:''}:oracle(c);
   const s=await session(archive);
   try{
     if(name==='virtual-file-read'){
       const t=s.vm.runtime.targets.find(t=>t.getName()==='Interpreter');
       const byName=Object.fromEntries(Object.values(t.variables).map(v=>[v.name,v]));
       byName['Virtual file paths'].value=['minipy-vfs-fixture.txt'];
       byName['Virtual file contents'].value=['hello virtual file'];
     }
     const r=s.run(c,expected);runs.push({name,...r});
     fs.writeFileSync(out,JSON.stringify(runs,null,2)+'\n');
     console.error(name,r.pass?'PASS':'FAIL',r.error,r.out.join('|'));
   }finally{s.vm.quit();}
 }
 process.exit(runs.every(x=>x.pass)?0:1);
})().catch(e=>{console.error(e);process.exit(2)});
