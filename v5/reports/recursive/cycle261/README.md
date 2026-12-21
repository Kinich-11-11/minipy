# MiniPy C261 / v5.65

基线：295/300 通过，5 例存在语义偏差。正式复测只跑了这些原失败例，同一候选版 **5/5 通过**；其余 295 例未重跑。另有 31 个定向对照全部通过。

修复：修复单字节序列的 ord、指定编码的 bytearray 构造、str.rindex/rfind 的 Unicode 码点下标、ExceptionGroup 筛选后保留备注，以及 async 返回表达式中带括号的双 await 加法。

下一次五轮集中回归在 C263。
