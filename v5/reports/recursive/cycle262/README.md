# MiniPy C262 / v5.66

基线：296/300 通过，4 例存在语义偏差。正式复测只跑了这些原失败例，同一候选版 **4/4 通过**；其余 296 例未重跑。另有 17 个定向对照全部通过。

修复：支持编码时的 xmlcharrefreplace 与显式 UTF-32-BE 编解码，补齐 bytearray 的 capitalize 和 swapcase，并以完整 Unicode 字符分类修复 str.isalnum。

下一次五轮集中回归在 C263。
