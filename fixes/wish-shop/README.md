# wish-shop 卡死：根因与修复（2026-12-03）

## 现象
预览打开后停在“星灵许愿局 载入时间偏长…重新载入”，控制台：
`SyntaxError: Unexpected identifier 'while_1'`，React 树从未挂载。

## 根因
包内 `assets/index-c8JPXtOU.js` 有 5 处字面量被改坏：

| 应有 | 实际 | 次数 |
| --- | --- | --- |
| `while(1)` | `while_1` | 4 |
| `.slice(1)` | `.slice_1` | 1 |

`do{…}while(1)` 变成 `do{…}` 后跟一条 `while_1;` 表达式语句：语法在部分位置仍能通过解析，
但循环语义被抹掉，React 调度器直接抛错。这不是原包的问题特征，更像导入/打包环节的
批量文本替换把 `(1)` 换成了 `_1`。

## 修复
```bash
node fixes/wish-shop/fix-mangled-literals.mjs path/to/assets/index-c8JPXtOU.js --write
```

## 验证（本地，非交付预览）
补丁后本地起服务跑同一套无头判定：`exceptions` 从
`["SyntaxError: Unexpected identifier 'while_1'"]` 变为 `[]`，页面进入 React 外壳并开始拉子 chunk。
（本地缺其余 1651 个资源，404 属预期。）

## 待办
1. 全量下载该 release 的 1652 个文件 → 补丁 → 重新上传草稿 → 预览实跑。
2. 用同一脚本扫其余卡死包（quarantine / starcraft-ashfall / mp-koeub-ink-run / mp-road-to-the-boat-king），
   确认 `_1` 类损坏是否系统性存在。
