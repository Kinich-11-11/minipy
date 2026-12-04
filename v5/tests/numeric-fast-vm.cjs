'use strict';
const fs=require('node:fs');
const {session,oracle}=require('./run.cjs');
const [archive,out,selection='all']=process.argv.slice(2);
console.log=console.warn=()=>{};
const cases={
 scalar:`def f(n):\n    a=0\n    for i in range(n):\n        a+=i\n    b=sum(j*j for j in range(4))\n    return a+b\nprint(f(20))`,
 matrix:`def f(A):\n    n=len(A)\n    B=[[0.0]*n for i in range(n)]\n    for i in range(n):\n        for j in range(n):\n            B[i][j]=sum(A[i][k]*A[k][j] for k in range(n))\n    return B\nprint(f([[1.0,2.0],[3.0,4.0]]))`,
 nested:`def h(A):\n    n=len(A)\n    r=[0]*n\n    for i in range(n):\n        r[i]=sum(x*x for x in A)\n    return r,A[:]\ndef f(A):\n    B=A[:]\n    for i in range(3):\n        B,C=h(B)\n    x=sum(B)\n    return B,C,x\nprint(f([1,2]))`,
 control:`def f(values):\n    total=0\n    for i in range(50):\n        if i>3:\n            break\n        total+=i\n    b=sum(values)\n    return total+b\nprint(f([1,4]))`,
 fallback:`def f(A):\n    x=sum(A)\n    for i in range(2):\n        A.append(i)\n    return x\na=[4,5]\nprint(f(a),a)`,
 object:`class C:\n    def __init__(self):\n        self.a=[1.0,2.0]\n        self.n=2\n    @staticmethod\n    def twice(x):\n        return x*2\n    def get(self,i):\n        return self.twice(self.a[i])\n    def f(self,n):\n        for i in range(n):\n            for j in range(self.n):\n                self.a[j]+=self.get(j)\n        z=sum(self.a)\n        return z\nc=C()\nprint(c.f(2),c.a)`,
 gc:`def f(n):\n    x=0\n    src=[1,2,3]\n    for i in range(n):\n        row=[j*j for j in src]\n        x=sum(row)\n    return x\nprint(f(5000))`,
 memo_version:`def dot(xs):\n    return sum(x*x for x in xs)\ndef f(n):\n    row=[1,2]\n    result=0\n    for i in range(n):\n        result+=dot(row)\n        result+=dot(row)\n        row[0]+=1\n    return result+sum(row)\nprint(f(4))`,
 memo_nested:`def calc(mat):\n    return sum(x*x for x in mat[0])\ndef f(n):\n    mat=[[1,2]]\n    total=0\n    for i in range(n):\n        total+=calc(mat)\n        total+=calc(mat)\n        mat[0][0]+=1\n    return total+sum(mat[0])\nprint(f(4))`,
 memo_copy:`def copied(xs):\n    return [x*2 for x in xs]\ndef f(n):\n    row=[1,2]\n    result=0\n    for i in range(n):\n        p=copied(row)\n        p[0]=100\n        q=copied(row)\n        result+=q[0]\n    return result+sum(row)\nprint(f(4))`,
 return_alias:`def f(xs):\n    n=sum(xs)\n    for i in range(2):\n        n+=i\n    return xs\nrow=[1,2]\ny=f(row)\ny.append(3)\nprint(row,y)`,
 chained_compare:`def f(n):\n    vals=[1,2,3]\n    total=0\n    for i in range(n):\n        if 1<i<3:\n            total+=i\n    return total+sum(vals)\nprint(f(5))`,
 modular_sort:`def f(seed,n):\n    a=[]\n    for i in range(n):\n        seed=(seed*1103515245+12345)&0x7fffffff\n        a.append(seed)\n    b=sorted(a,key=lambda x:x%1000)\n    return b,seed\nprint(f(42,10))`,
};
if(process.env.MINIPY_REPORT){
 const report=fs.readFileSync(process.env.MINIPY_REPORT,'utf8');
 const code=id=>report.match(new RegExp('^### '+String(id).padStart(3,'0')+' ·[^\\n]*[\\s\\S]*?```python\\n([\\s\\S]*?)\\n```','m'))[1];
 cases.qr=code(84);cases.qr_short=code(84).replace('max_iter=500','max_iter=3');cases.nn=code(61);cases.tsp=code(62);cases.nn_short=code(61).replace('epochs=3000','epochs=3');cases.tsp_short=code(62).replace('generations=300','generations=3');
}
(async()=>{const results=[];for(const [name,code] of Object.entries(cases)){
 if(selection!=='all'&&!selection.split(',').includes(name))continue;
 const c={name,code},sess=await session(archive),rt=sess.vm.runtime;
 let stats=[];let orig=rt._primitives.procedures_call;
 const vals=()=>Object.fromEntries(rt.targets.flatMap(t=>Object.values(t.variables).map(v=>[v.name,v.value])));
 rt._primitives.procedures_call=(args,util)=>{
   const p=args.mutation.proccode;
   if(process.env.MINIPY_PROGRESS==='1'&&p==='numeric collect heap'){const z=vals();if(+z['NV gc epoch']%20===0)console.error('progress',name,z.FnName?.[z['NV outer fn']-1],z['NV steps'],'instructions',z['NV gc epoch'],'collections',z['NV memo hits'],'cache hits');}
   if(p==='numeric protected try %s'||p==='numeric run'||p==='numeric export %s %s'||(process.env.MINIPY_TRACE_NUMERIC==='1'&&p==='numeric execute instruction')){
     const z=vals();const state={proc:p,fn:z['NV outer fn'],name:z.FnName?.[z['NV outer fn']-1],candidate:z['NC candidate'],cache:z['NC cache'],entry:z['NC entry'],bad:z['NV bad'],ncbad:z['NC bad'],steps:z['NV steps'],pc:z['NV pc'],op:z['NV opcode'],value:z['NV value']?.slice(-10),type:z['NV type']?.slice(-10)}; if(stats.length<250)stats.push(state);
   }
   return orig(args,util);
 };
 try{const r=sess.run(c,oracle(c)),z=vals();const vm={success:z['NV success'],bad:z['NV bad'],steps:z['NV steps'],pc:z['NV pc'],opcode:z['NV opcode'],a:z['NV a'],b:z['NV b'],c:z['NV c'],d:z['NV d'],cache:z['NC fn row'],entries:z['NC entry'],fnNames:z.FnName,code:z['NC op']?.length,heap:z['NV heap value']?.length,gc:z['NV gc epoch'],memoHits:z['NV memo hits'],memoMisses:z['NV memo misses'],stack:z['NV value']?.slice(-10),kinds:z['NV type']?.slice(-10),locals:z['NV local value']?.slice(-30),localTypes:z['NV local type']?.slice(-30),fnStack:z['NV frame fn'],object:z['NV obj name']?.map((n,i)=>[n,z['NV obj type'][i],z['NV obj value'][i]])};if(process.env.MINIPY_DUMP_NUMERIC==='1')vm.instructions=z['NC op']?.map((op,i)=>[i+1,op,z['NC a'][i],z['NC b'][i],z['NC c'][i],z['NC d'][i]]);results.push({name,...r,vm,stats});fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');console.error(name,r.pass?'PASS':'FAIL',r.ms,r.error,JSON.stringify(r.out.slice(-5)),JSON.stringify({...vm,instructions:undefined}));}
 finally{sess.vm.quit();}
}})().catch(e=>{console.error(e);process.exit(2)});
