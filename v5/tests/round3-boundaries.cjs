'use strict';
const fs=require('node:fs');
const {session,oracle}=require('./run.cjs');
const [archive,out,selection]=process.argv.slice(2);
if(!archive||!out)throw Error('round3-boundaries.cjs <sb3> <json> [case-names]');
console.log=console.warn=()=>{};
const cases=[
 ['static-instance','class C:\n    @staticmethod\n    def f(x):return x+1\nprint(C().f(2))'],
 ['static-class','class C:\n    @staticmethod\n    def f(x,y=4):return x*y\nprint(C.f(3))'],
 ['static-zero','class C:\n    @staticmethod\n    def f():return 7\nprint(C().f())'],
 ['static-keyword','class C:\n    @staticmethod\n    def f(x,y):return x-y\nprint(C().f(y=3,x=8))'],
 ['static-mixed','class C:\n    @staticmethod\n    def f(x):return x*2\n    @classmethod\n    def g(cls,x):return cls.f(x)+1\nprint(C.g(4),C().g(5))'],
 ['generator-iter-list','class C:\n    def __iter__(self):\n        yield 1\n        yield 2\nprint(list(C()))'],
 ['generator-iter-sum','class C:\n    def __iter__(self):\n        yield 2\n        yield 4\nprint(sum(C()))'],
 ['native-iter-list','class C:\n    def __iter__(self):return iter([1,2,3])\nprint(list(C()))'],
 ['generator-iter-nested','class C:\n    def __iter__(self):\n        yield [1,2]\n        yield [3,4]\nprint(list(C()))'],
 ['getitem-iter-nested','class C:\n    def __getitem__(self,i):\n        if i>=2:raise IndexError\n        return [i,i+1]\nprint(list(C()))'],
 ['comprehension-iterators','its=[iter(i) for i in [[1,2],[3,4]]]\nprint(next(its[0]),next(its[1]),next(its[0]),next(its[1]))'],
 ['comprehension-iterator-length','its=[iter(i) for i in [[1],[2,3,4]]]\nprint(list(its[0]),list(its[1]))'],
 ['comprehension-iterator-dicts','its=[iter(i) for i in [{"a":1},{"b":2}]]\nprint(next(its[0]),next(its[1]))'],
 ['append-child-reference','rows=[]\nrow=[]\nrows.append(row)\nrow.append(1)\nx=rows[0]\nx.append(2)\nprint(rows,row)'],
 ['append-dict-reference','rows=[]\nd={}\nrows.append(d)\nd["a"]=1\nx=rows[0]\nx["b"]=2\nprint(rows,d)'],
 ['literal-child-reference','a=[]\nb=[a]\na.append(1)\nb[0].append(2)\nprint(a,b)'],
 ['attribute-list-alias','class C:\n    def __init__(self):self.x=[1]\nc=C()\nx=c.x\nx.append(2)\nprint(c.x,x)'],
 ['attribute-dict-alias','class C:\n    def __init__(self):self.x={}\nc=C()\nx=c.x\nx["k"]=3\nprint(c.x,x)'],
 ['attribute-rebind','class C:\n    def __init__(self):self.x=[1]\nc=C()\nx=c.x\nc.x=[2]\nx.append(3)\nprint(c.x,x)'],
 ['attribute-list-linked','class C:\n    def __init__(self):self.x=[1,None]\nc=C()\nx=c.x\nx[1]=[2,None]\ny=c.x\nprint(y)'],
 ['generator-local-shadow','total=100\ndef accum(xs,f):\n    it=iter(xs)\n    total=next(it)\n    yield total\n    for x in it:\n        total=f(total,x)\n        yield total\nprint(list(accum([1,2,3],lambda a,b:a+b)))\nprint(total)'],
 ['generator-two-calls','def acc(xs,f):\n    it=iter(xs)\n    total=next(it)\n    yield total\n    for x in it:\n        total=f(total,x)\n        yield total\nprint(list(acc([1,2,3],lambda a,b:a+b)))\nprint(list(acc([1,2,3],lambda a,b:a*b)))'],
 ['generator-parameter-shadow','x=90\ndef g(x):\n    yield x\n    yield x+1\na=g(3)\nprint(next(a),next(a),x)'],
 ['generator-receiver','class C:\n    def __init__(self,n):self.n=n\n    def __iter__(self):\n        yield self.n\n        yield self.n+1\nfor x in C(6):\n    print(x)'],
 ['class-range-case','class Range:\n    def __init__(self,x):self.x=x\n    def __repr__(self):return "Range({})".format(self.x)\nprint(Range(4))\nprint(list(range(3)))'],
 ['class-alias-static','class C:\n    @staticmethod\n    def f(x):return x+1\nD=C\nprint(D.f(6))'],
 ['indexed-child-reference','a=[None]\nb=[1]\na[0]=b\nb.append(2)\nx=a[0]\nx.append(3)\nprint(a,b)'],
 ['indexed-rebind-reference','a=[None]\nb=[1]\na[0]=b\nb=[2]\nb.append(3)\nprint(a,b)'],
 ['path-self-rebind','a=[1,[2,[3,None]]]\nb=a\nwhile b[1] is not None:\n    b=b[1]\nb[0]=4\nprint(a,b)'],
 ['nested-path-copyback','class G:\n    def __init__(self):self.a=[[] for i in range(4)]\n    def add(self,u,v):\n        self.a[u].append([v,len(self.a[v])])\n        self.a[v].append([u,len(self.a[u])-1])\ng=G()\nfor u,v in [(0,1),(0,2),(1,2),(1,3),(2,1)]:g.add(u,v)\nprint(g.a)'],
];
(async()=>{
 const runs=[];
 for(const [name,code] of cases){
   if(selection&&!selection.split(',').includes(name))continue;
   const c={name,code};const s=await session(archive);
   try{const r=s.run(c,oracle(c));runs.push({name,...r});fs.writeFileSync(out,JSON.stringify(runs,null,2)+'\n');console.error(name,r.pass?'PASS':'FAIL',r.error,r.out.join('|'));}
   finally{s.vm.quit();}
 }
 process.exit(runs.every(x=>x.pass)?0:1);
})().catch(e=>{console.error(e);process.exit(2)});
