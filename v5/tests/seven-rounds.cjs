'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {session,oracle}=require('./run.cjs');
const [archive,report,out,selection='all']=process.argv.slice(2);
const cases={};
if(report!=='probes'){
  const sections=fs.readFileSync(report,'utf8').split(/^### (R\d+-\d+)[：:]/m);
  for(let i=1;i<sections.length;i+=2){
    const m=sections[i+1].match(/\*\*原始测试程序\*\*\s*```python\n([\s\S]*?)\n```/);
    assert(m,sections[i]);cases[sections[i]]={name:sections[i],code:m[1]};
  }
}else{
  const probes={
    direct_append:`class Item:\n    def __init__(self, v):\n        self.v=v\nclass Box:\n    def __init__(self):\n        self.items=[]\n    def add(self, v):\n        self.items.append(Item(v))\n    def show(self):\n        print(len(self.items))\n        for x in self.items:\n            print(x.v)\na=Box()\na.add(4)\na.add(8)\na.show()`,
    attr_append:`class Box:\n    def __init__(self):\n        self.items=[]\n    def add(self,x):\n        self.items.append(x)\na=Box()\na.add(4)\nprint(a.items)`,
    nested_append:`class Box:\n    def __init__(self):\n        self.items={'a':[]}\n    def add(self,x):\n        self.items['a'].append(x)\na=Box()\na.add(4)\nprint(a.items)`,
    repr_format:`class Obj:\n    def __init__(self,x):\n        self.x=x\n    def __repr__(self):\n        return 'Obj({})'.format(self.x)\na=Obj(1)\nb=Obj(2)\nprint('x {} {} {} y'.format(a,b,3))\nprint('prefix',a,'suffix',b)`,
    repr_print:`class Obj:\n    def __init__(self,x):\n        self.x=x\n    def __repr__(self):\n        return str(self.x)\na=Obj(3)\nprint('prefix',a,'suffix')`,
    nested_format:`def x():\n    return '{}'.format(7)\nprint('{} {{}} {}'.format(x(),x()))`,
    constructor_receiver:`class A:\n    def __init__(self,x):\n        self.x=x\n    def add(self,y):\n        self.x+=y\n        return self\na=A(1).add(2).add(3)\nprint(a.x)`,
    invoke_closure:`def decor(f):\n    def wrap(x):\n        return f(x)+1\n    return wrap\n@decor\ndef f(x):\n    return x*2\nprint(f(3))`,
    exc_names:`try:\n    raise ConnectionError('no')\nexcept ConnectionError as e:\n    print(str(e))`,
    unpack_underscore:`a,b,_=(1,2,3)\nprint(a,b,_)`,
    multiline:`a=[1,2,\n    3,4]\nprint(a)\nprint('{} {}'.format(\n    1, 2))`,
    dictstring:`d={'{':'x','}':'y',':':'z'}\nprint(d['{'],d['}'],d[':'])`,
    keyword_set:`print(sorted({'for','if','in',':','[','}'}))`,
    tuple_gen:`def f(xs):\n    return sum(1 for op, _ in xs if op == '+')\nprint(f([('+','a'),('-','b'),('+','c')]))`,
    tuple_gen_map:`def f(xs):\n    return list(b for a,b in xs)\nprint(f([(1,2),(3,4)]))`,
    nested_ctor:`class A:\n    def __init__(self,x):\n        self.x=x\nclass B:\n    def __init__(self,x):\n        self.x=x\nclass C:\n    def __init__(self):\n        self.x=7\n    def f(self):\n        return B(A(self.x))\nc=C()\nb=c.f()\nprint(b.x.x,c.x)`,
    keyword_ctor:`class A:\n    def __init__(self,x=0):\n        self.x=x\nclass B:\n    def __init__(self):\n        self.x=42\n    def f(self):\n        return A(x=self.x)\nb=B()\nprint(b.f().x,b.x)`,
    closure_self:`class A:\n    def __init__(self,x):\n        self.x=x\n    def make(self):\n        def handler():\n            return self.x\n        return handler\nclass B:\n    def __init__(self):\n        self.x=99\n    def run(self,fn):\n        print(fn(),self.x)\na=A(7)\nf=a.make()\nb=B()\nb.run(f)`,
    print_lines:`print('abcdefghijklmnopqrstuvwxyz\\n')\nprint('\\nend\\n')\nprint('a'*26+'\\n'+'b'*26+'\\n')\nprint()`,
    super_fmt:`class A:\n    def __init__(self,x):\n        self.x=x\nclass B(A):\n    def __init__(self,x):\n        super().__init__('{}'.format(x))\n        self.y=x\nb=B(7)\nprint(b.x,b.y)`,
  };
  Object.assign(probes,{
    lexical_receiver_repeated:`class A:
    def __init__(self,x):
        self.x=x
    def make(self):
        def handler():
            return str(self.x)
        return handler
class B:
    def __init__(self):
        self.x=9
    def run(self,fn):
        print(fn(),self.x)
a=A(7)
f=a.make()
b=B()
b.run(f)
b.run(f)`,
    nested_sequence_compare:`a=[((1,2),3),((1,),5),((1,2),1),((1,3),0)]
print(sorted(a))`,
    function_attribute_reference:`def decorator(f):
    cache={}
    def wrap(x):
        cache[x]=f(x)
        return cache[x]
    wrap.cache=cache
    return wrap
@decorator
def f(x):
    return x+1
print(f(3),f.cache)
print(f(9),f.cache)`,
    remove_object_equality:`class Item:
    def __init__(self,x):
        self.x=x
    def __eq__(self,other):
        return self.x==other.x
a=[Item(1),Item(2),Item(3)]
a.remove(Item(2))
print([x.x for x in a])`,
    exception_alias:`def f(types):
    try:
        raise ValueError('bad')
    except types as e:
        print(str(e))
f((TypeError,ValueError))`,
    decorator_factory:`def deco(n):
    def apply(f):
        def wrap(x):
            return f(x)*n
        return wrap
    return apply
@deco(3)
@deco(2)
def f(x):
    return x+1
print(f(4))`,
    trailing_literal_comma:`def f(xs, y):
    return xs,y
print(f([1,2,],3))
print(f([[1,], [2,3,],],4))`,
  });
  for(const [name,code] of Object.entries(probes))cases[name]={name,code};
}
console.log=console.warn=()=>{};
(async()=>{const results=[];for(const c of Object.values(cases)){
  if(selection!=='all'&&!selection.split(',').includes(c.name))continue;
  const sess=await session(archive),rt=sess.vm.runtime;
  if(process.env.TRACE){const hook=rt._primitives.procedures_call,rx=new RegExp(process.env.TRACE);rt._primitives.procedures_call=(args,util)=>{
    if(rx.test(args.mutation.proccode)){const vals=Object.fromEntries(rt.targets.flatMap(t=>Object.values(t.variables).map(x=>[x.name,x.value])));console.error('TRACE',JSON.stringify({proc:args.mutation.proccode,args:Object.fromEntries(Object.entries(args).filter(([k])=>k!=='mutation')),pc:vals.pc,src:vals.Src267?.[vals.pc-1],ev:vals.ev,et:vals.evtype,fn:vals.FnStack,variables:Object.fromEntries((process.env.VARS||'').split(',').filter(Boolean).map(v=>[v,vals[v]])),stack:util.thread.stack.slice(-12)}));}
    return hook(args,util);
  };}
  try {const exp=oracle(c),r=sess.run(c,exp);results.push({id:c.name,...r});fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');console.error(c.name,r.pass?'PASS':'FAIL',r.ms,r.error,'line',r.line,JSON.stringify(r.out),r.pass?'':JSON.stringify(exp.out));}
  finally{sess.vm.quit();}
}if(results.some(r=>!r.pass))process.exitCode=1;})().catch(e=>{console.error(e);process.exit(2)});
