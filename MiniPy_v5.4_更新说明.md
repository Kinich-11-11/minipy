# MiniPy v5.4 更新说明

2026-11-29

> 语言语义与 v5.3 相同；本次只修复变量面板里内部 `__name__` 的显示与错位问题。

## 1. 交付物

| 项目 | 值 |
|---|---|
| 作品 | `MiniPy_v5.4.sb3` |
| 大小 | 2,425,313 字节 |
| SHA-256 | `C2F0FB69428BD6C72FCBED35C4EE94E0EEAAF34B7255E93C01CFE00E879BE09A` |
| 积木 | 75,177 |
| 自定义过程 | 653 |
| 归档条目 | 533 |
| 输入基线 | `MiniPy_v5.3.sb3`（SHA-256 `DAC110716C68BF139C73FE8A4BBAFDB4C39ACF93B3008E23505BFE17D30839D97`） |

## 2. 问题与根因

**现象**：变量区第一行出现 `__name__`，但没有值；它后面的变量值整体向上错一行，例如 `a` 显示成 `1` 的位置却是 `__name__` 的值，后续变量依次错位。

**根因**：变量面板用同一个下标同时读取 `Names` 和 `Show`（`Show` 保存格式化后的显示值）。v4.258 为支持 `__name__` 增加了 RUN 初始化，在清空 `Names` / `Values` / `Types` 后立即执行 `assign(__name__, "__main__")`；而 v4 原有的 RUN 初始化在这之后还要执行一次 `delete all Show`。于是：

- `Names` / `Values` / `Types` 保留 `__name__` 这一项；
- `Show` 中刚写入的 `__main__` 被随后的清空删掉；
- 四张表从 4 项变成 3 项，面板按同下标配对时所有值向前错一行。

## 3. 修复内容

1. **恢复初始化顺序**：把 RUN 初始化中的 `delete all Show` 移到 `assign(__name__, "__main__")` 之前。这样 `Names` / `Values` / `Types` / `Show` 重新严格同下标。
2. **隐藏 `__name__` 行**：变量面板的下标由 `varpage + ri` 改为 `varpage + ri + vskip`。`vskip` 在 `Names[1] == "__name__"` 时为 1，否则为 0；面板从第 2 项开始显示，`__name__` 不占行，用户变量从第一行开始且值与名字对齐。
3. **修正翻页上限**：变量面板的滚动上限由 `len(Names) - 3` 改为 `len(Names) - 3 - vskip`；滚动前重新计算 `vskip`，所以最后一页仍能看到最后一个用户变量。程序执行 `del __name__` 后 `vskip` 自动回到 0，不会误隐藏第一个用户变量。
4. **保留 `__name__` 语义**：`__name__` 仍然是真正的 Python 全局，`print(__name__)`、在函数内读取、赋值和 `del __name__` 都与 v5.3 行为一致；变化的只是变量面板不再为它留一行。
5. **版本标识**：HELP 首行改为 `MiniPy v5.4`；`meta.agent` 同步更新。

## 4. 验证

| 检查 | 结果 |
|---|---|
| 结构校验（`v5/validate.cjs`） | 533 个归档条目、积木树/父边/资源全部通过 |
| 四表对齐 | 运行 `a = 1; b = 2; c = 3` 后 `Names`/`Values`/`Types`/`Show` 均为 4 项，`Show` 第 1 项为 `__main__` |
| 面板文本捕获 | 变量区（x=74，y=80/67/54/41）实际绘制 `a = 1`、`b = 2`、`c = 3`，没有 `__name__` 行 |
| 5 个用户变量翻页 | 第 1 页 `a..d`，第 2 页 `b..e`；`varpage` 最大为 2（= 6 - 3 - 1） |
| 删除内部名 | `del __name__` 后 `Names = ["a"]`、`Show = ["1"]`，面板显示 `a = 1` |
| `__name__` 读写 | `print(__name__)` 输出 `__main__`；赋值后输出 `x` |
| HELP | 首行 `MiniPy v5.4`，共 157 行输出 |
| 回归子集 | `main,semantic,objects,aliases` 40/40 |
| 生命周期 | `v5/tests/lifecycle.cjs` 5/5（暂停/恢复、两种输入模式、60 次连续 RUN、超限后重跑） |
| 面板专项测试 | `_work/test_v54_panel.cjs` 通过 |

## 5. 复现

```sh
python _work/build_v54.py
python _work/unzip_v54.py
node _work/validate_v54.cjs
node _work/test_v54_panel.cjs
node v5/tests/run.cjs MiniPy_v5.4.sb3 v5/reports/v54-regress.json main,semantic,objects,aliases
node v5/tests/lifecycle.cjs MiniPy_v5.4.sb3 v5/reports/v54-lifecycle.json
```

构建脚本以 `MiniPy_v5.3.sb3` 为输入并校验其 SHA-256；只修改 Controller、TextRenderer 和 Interpreter 的初始化/显示路径，不改变解释器求值逻辑。ZIP 条目使用固定时间戳，重复构建得到相同 SHA-256。

## 6. 边界

- 本次只修复显示层：如果程序先 `del __name__`、之后又把它赋值回来，它会作为普通全局变量按正常规则显示；这与“删除内部标记后它就是用户变量”的语义一致。
- 变量面板仍是 4 行一页、26 列截断，容量与 v5.3 相同；本次只让内部 `__name__` 不占用行。
