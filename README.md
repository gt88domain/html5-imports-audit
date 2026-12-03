# html5.ai 第三方导入游戏包 · 摸底与实测评级

对象：354 个第三方导入的草稿游戏包（html5.ai 后台草稿架），可测池 181 个。数据时间 2026-12-03。

## 文件

| 文件 | 内容 |
| --- | --- |
| `drafts-aligned-20261203.csv` | 412 份草稿构建 × 44 列。列结构与线上在架表（39 列）对齐，另加草稿类型/草稿版本/预览地址/首屏体积/引擎 |
| `p1-assessment-20261203.csv` | 16 个 P1 包的本机实测结果：进到哪一步、五维评分、rAF 帧率、报错、截图路径 |
| `screenshots/` | 16 个 P1 × 3 张（菜单 / 交互后 / 延迟后） |

## P1 实测结论（16 个）

**真能玩 5 个**：`mp-outpost-horde-defense`（第一人称合作守点，进到教程 1/13 步）、`endless-abyss`（回合制卡牌战斗，能量/手牌/敌人血量全正常）、`mp-kyunbell-maid-cafe`（3D 女仆咖啡厅可走动）、`whale-idol`（经营主界面 HUD 齐全）、`emberfall`（打完一局到结算，但 13 秒 0 击杀疑似秒死）。

**卡死 5 个**：`wish-shop`（载入 0%，`SyntaxError: while_1`）、`quarantine`（SENSOR 0%，缺 glb）、`starcraft-ashfall`（`SyntaxError: Unexpected {`）、`mp-koeub-ink-run`（载入 28%，首屏 157MB）、`mp-road-to-the-boat-king`（"正在准备比赛水面"不动）。

**停在菜单/选人 3 个**：`hex-arena`（到英雄选择，未进战斗）、`mini-world-fight`（角色选择，未进对战）、`dota1`（主菜单完整，进战斗失败）。

**其他 3 个**：`librecorsa`（载入 85% 后停，React #418）、`opusmc`（停在用户协议弹窗，首屏 41.8s）、`tachyon-sprint`（Unity WebGL 需 WebGL2，本环境无法判定）。

## 口径

- **首屏 MB / 首屏就绪 s**：首屏 bytes 来自构建记录（首帧前真实下载量）；就绪秒数是本机冷启动实测，纯白屏与纯色页不计为"出画面"。
- **帧率**：`requestAnimationFrame` 采样，窗口置于屏外。30 是游戏自锁或掉到 30（hex-arena 自身 HUD 也显示 30），120 是跑到刷新上限。只作参考，不等同 GPU 帧时间。
- **评分**：只填有证据的项。玩法/画面/重玩依据截图与画面推进；操作/性能只在真实操作观察后才给分，未进关的留空——留空是"未评"，不是 0 分。
- **预览地址**：已抹去访问 token（未发布草稿的凭证不外发）。

## 复现

本机 Chrome（非 headless，GPU 开启，窗口移到 `-3000,-3000` 避免干扰桌面），CDP 逐像素解码判"真的出画面"，DOM 文本定位按钮后发真实鼠标事件，串行一次一个，测完清理 profile。
