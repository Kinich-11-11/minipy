'use strict';
const fs=require('node:fs');
const {session,oracle}=require('./run.cjs');
const [archive,out,selection]=process.argv.slice(2);
if(!archive||!out)throw Error('round4-boundaries.cjs <sb3> <json> [case-names]');
console.log=console.warn=()=>{};
const cases=[
 ['set-generator-repeat','def f():\n    return any(x>1 for x in {1,2})\nprint(f(),f())\nprint(list(x for x in {1,2}))\nprint(list(x for x in {1,2}))'],
 ['unpack-container-rebind','d={"a":{"n":1},"b":{"n":2}}\nrows=[]\nfor k,v in d.items():\n    rows.append((k,v))\nprint(rows)\nv["n"]=3\nprint(rows)'],
 ['unpack-nested-reference','a=[1]\nb=[2]\nrows=[("x",a),("y",b)]\nfor key,v in rows:\n    v.append(3)\nprint(a,b)'],
 ['bound-argument-receiver','class C:\n    def __init__(self,x):self.x=x\n    def f(self,other):return self.x,other.x\n    def g(self,other):return other.f(self)\na=C(10)\nb=C(20)\nprint(a.g(b),a.x,b.x)'],
 ['class-attribute-alias','class C:\n    pass\nD=C\nD.x=42\nprint(hasattr(D,"x"),C.x,D.x)'],
 ['descriptor-inheritance','class D:\n    def __set_name__(self,owner,name):self.name=name\n    def __get__(self,obj,owner):\n        if obj is None:return self\n        return obj.__dict__.get(self.name,0)\n    def __set__(self,obj,v):obj.__dict__[self.name]=v\nclass A:\n    x=D()\nclass B(A):pass\nb=B()\nprint(b.x)\nb.x=5\nprint(b.x,A.x.name,B.x.name)'],
 ['instance-namespace','class C:\n    def __init__(self):self.n=1\nc=C()\nd=c.__dict__\nd["x"]=2\nc.n=3\nprint(c.x,d["n"],c.__dict__)'],
 ['namespace-nested-identity','class C:\n    def __init__(self):self.n=0\nc=C()\nd=c.__dict__.setdefault("cache",{})\nc.n+=1\nd["x"]=3\nprint(c.__dict__.setdefault("cache",{}))'],
 ['method-return-path','class C:\n    def __init__(self):self.tables={}\n    def put(self,k,v):self.tables.setdefault("r",{})[k]=v\nc=C()\nc.put(1,7)\nc.put(2,8)\nc.put(1,9)\nprint(c.tables,list(c.tables.get("r",{}).values()))'],
 ['metaclass-wrapper','class Meta(type):\n    def __new__(m,n,b,ns):\n        ns["extra"]=9\n        return super().__new__(m,n,b,ns)\nclass K(metaclass=Meta):\n    def __init__(self,x):self.x=x\n    def f(self):return self.x+self.extra\nprint(K(3).f(),K.extra)'],
 ['compact-repetition','a=[0]*30000\na[0]=4\na[-1]=7\na.append(11)\nprint(len(a),a[0],a[1],a[-2],a[-1])'],
 ['literal-operators','print("<"=="<", ">"=="<", "a"<"b", "=="=="==")'],
 ['async-gather','import asyncio\nasync def task(x):\n    print("start",x)\n    await asyncio.sleep(x/10)\n    print("end",x)\n    return x*2\nasync def main():\n    print(await asyncio.gather(task(2),task(1)))\nasyncio.run(main())'],
];
(async()=>{const runs=[];for(const [name,code] of cases){if(selection&&!selection.split(',').includes(name))continue;const c={name,code},s=await session(archive);try{const r=s.run(c,oracle(c));runs.push({name,...r});fs.writeFileSync(out,JSON.stringify(runs,null,2)+'\n');console.error(name,r.pass?'PASS':'FAIL',r.error,r.out.join('|'));}finally{s.vm.quit();}}process.exit(runs.every(r=>r.pass)?0:1);})().catch(e=>{console.error(e);process.exit(2)});
