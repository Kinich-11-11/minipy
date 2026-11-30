# MiniPy v5.4 · 15 例修复与回归报告

## 结论

- 对照原 DeepSeek 报告选取 15 项原本不通过的程序。最终版本实测 **15/15** 通过。
- 79 项仓库既有兼容性回归：基线 73/79，最终版 73/79，新增失败 0；输出、异常、状态全部一致。
- 新增边界用例：11/11 通过。
- 本轮没有改写测试程序；全部修复发生在 Scratch Interpreter 的积木图上。
- 未重复运行原报告全部 103 项，因此不公布新的完整套件通过率。

## 可追溯性

- 唯一输入：上传的 MiniPy_v5.4.sb3（SHA-256 `c2f0fb69428bd6c72fcbed35c4ee94e0eeaaf34b7255e93c01cfe00e879be09a`）。
- 修复版 SHA-256：`51ccfeffd28e3cc4e1fdade9eebae2e76dc1af67da3b32c6c9375fc748d00477`，大小 2375816 bytes。
- 修复以 v5 的 Graph 补丁式架构实现，532 个原资源逐字节一致，保留原代码编辑器；构建附带项目图、反向父节点、过程签名和资源 MD5 校验。
- Scratch VM 5.0.300，CPython 3.12.14；每个目标程序重新载入最终 SB3，RUN 广播执行，输出按 26 字符折行精确比较；同时检查运行完成、原源代码不变、调用帧清空。目标用例限时 60 秒（原报告为 30 秒）。

## 15 项逐项验证

| ID | 原始示例 | 原问题 | 修复后的判定 | 实测运行耗时 |
|---:|---|---|---|---:|
| 3 | 面向对象：银行账户（中文） | 输出不一致 | 通过 | 8.41 s |
| 4 | 学生成绩分析（中文） | KeyError: total | 通过 | 14.53 s |
| 10 | Student Score Analysis | KeyError: total | 通过 | 13.63 s |
| 17 | 学生成绩分析（无需输入） | KeyError: total | 通过 | 13.38 s |
| 21 | 简单栈与队列 | AttributeError: list.popleft | 通过 | 9.72 s |
| 28 | 学生成绩分析（无库） | KeyError: total | 通过 | 11.79 s |
| 47 | A* 寻路 | SyntaxError: expression | 通过 | 30.06 s |
| 49 | Dijkstra 最短路径 | SyntaxError: expression | 通过 | 13.93 s |
| 51 | Thompson NFA / 通配符 | SyntaxError: missing expression | 通过 | 11.18 s |
| 56 | N 皇后 | AttributeError: int.bit_length | 通过 | 23.12 s |
| 59 | B 树 | SyntaxError: expression | 通过 | 17.47 s |
| 64 | Huffman 编码 | SyntaxError: expression | 通过 | 27.06 s |
| 65 | LU 分解 | TypeError: string index required | 通过 | 14.04 s |
| 68 | LRU-K 缓存 | 输出不一致 | 通过 | 10.53 s |
| 71 | 矩阵行列式（高斯） | TypeError: string index required | 通过 | 17.69 s |

上述耗时仅为此测试环境内的 RUN 耗时，不等同于原生 Scratch 或其他设备性能。 超过原报告 30 秒限制的程序已在延长到 60 秒的复测中完成，因此功能通过，不承诺原严格限时下通过。

## 解释器修复点

- f-string 保留调用方 token，解码标准转义
- for 迭代对象引用绑定
- 对象方法接收者不被内部临时列表覆盖
- 属性/下标多目标赋值先求 RHS，再依次回写
- 字符串字面量 * 与 ** 不参与参数解包
- 普通整数接收者 bit_length 方法分派
- 关键字构造参数改走常规绑定
- 属性/下标多目标赋值
- 推导式结果不继承最后一项切片的引用
- setdefault 的可变默认值身份与回写
- 推导式结果引用清理

## 额外边界测试

| 用例 | 判定 |
|---|---|
| loop-reference-distinct-rows | 通过 |
| loop-rebinding-does-not-copy-first-row | 通过 |
| comprehension-slices-are-independent | 通过 |
| dict-setdefault-reference-hit-and-miss | 通过 |
| dict-setdefault-object-attribute | 通过 |
| integer-bit-length-values | 通过 |
| literal-unpacking-markers | 通过 |
| constructor-keyword-argument | 通过 |
| formatted-token-method-receiver | 通过 |
| attribute-index-tuple-swap | 通过 |
| deque-nested-receiver | 通过 |

## 既有未通过项（与基线相同）

- dictviews-boundaries / view-explicit-repr-str
- dictviews-boundaries / iterator-size-change
- dictviews-boundaries / iterator-value-change
- nestedrefs-boundaries / dict-named-values-alias
- nestedrefs-boundaries / nested-delete-shared
- nestedrefs-boundaries / shared-argument-child

## 说明

其余未通过的 DeepSeek 程序（例如未支持模块、描述符、元类、生成器协议、字符码及运行限制）不在本轮 15 项修复范围内。不要将本轮结果理解为所有 CPython 功能均已实现。

