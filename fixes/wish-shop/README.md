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

## 重传回执（2026-12-04）
- 新 releaseId `5cb2cfdf-ed07-4819-9f76-22353fd0b020`（version v1，复用了被回收的 v1）
- files=1652 bytes=221113350 visibility=private published=false
- preview 到期 2027-01-02
- 旧 releaseId `ad5968b2-…` 分两轮才删净（首轮 R2 剩 52 个对象，次轮 completed=true），
  所以第一次重传报「wish-shop v1 is already registered」

## 重传后实跑
标题页正常出现（「预加载」「退出」「点击画面播放音乐」），无 JS 异常，见 `evidence/title-after-fix.png`。

## 新阻塞：外链资产被 CSP 拦
包内 972 处引用 `https://www.zaohuacdn.com`（950 个唯一 URL）：
- 383 个可访问，合计 **572 MB**
- 567 个已 404

CSP（`apps/play/src/index.ts` 的 `img-src`/`media-src`）只允许包自身 origin，
所以背景图、视频、mp3 全部被拦，标题页是纯黑。

三条路：
1. 平台加一条兼容白名单（`img-src`/`media-src` 允许 `https://www.zaohuacdn.com`，仅 rich-import 生效）
   —— 一处改动 + 部署，同类外链包一起受益；属线上安全策略变更，需要明确授权。
2. 资产本地化：572 MB 进包，且 567 个链接已死，不划算。
3. 到此为止：记为「语法已修、外链受限」，转回 P1 其他包。

## 最终处置（2026-12-04）
放弃并删除。草稿 releaseId `5cb2cfdf-…` 已回收（objects 1600+52，`completed=true`，`leftover=0`），
D1 复核 `releases=0 / games=0`；本地 214MB 临时包与抓取脚本已清理。
原因：语法损坏已修好，但 950 个外链资产中 567 个已 404、剩余 572MB 且全被 CSP 拦截，
补齐不现实；为一个素材残缺的第三方 demo 开线上 CSP 口子不值得。
