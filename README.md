# 雾港护航 · Mist Harbor

一题完整的「俯视角射击·浏览器原生 Canvas/WebGL」专家开发任务。用 9 发拦截弹保护一艘只有 2 点耐久的运输艇。越早接缆，越快赶到潮闸，也越需要在闸前应对岸炮。

![护航与拦截](proof/salvo.png)

## 先玩一局

Windows 10 x64 实测环境为 Node.js 22.23.1、Chromium Headless Shell 161.0.8219.4。日常游玩使用支持 ES 模块、Canvas 2D、Pointer Events 和 structuredClone 的桌面 Chromium，配键盘和鼠标。无需安装 npm 包、外部引擎或联网。解压后在根目录执行以下命令。

```sh
cd reference
node serve.mjs
```

打开终端打印的地址。端口默认为 4173，可追加数字指定另一端口，0 表示自动分配。不要直接双击工程里的 HTML，浏览器需要经本地 HTTP 加载模块和 JSON。按 Ctrl+C 停止。另一终端在根目录执行 `cd starter` 后运行 `node serve.mjs 4174` 即可单独试航。两个目录各自拷出也可独立启动，服务器只提供本目录白名单资源。

**Enter 开始，E 牵引，按住 → 跟船约六秒再松开。** 方向键驾驶薄荷绿色护送艇。指针瞄准红弹中心，左键发射，弹体接触才算拦截。靠近运输艇按 E 切换，超距会断缆。黄色闸线闭合时继续防守。空格暂停或继续，暂停时用句号单步或 Shift + 句号十步。R 回到待命，导出航迹请在重开前完成。

## 分发与复现

- 开发者仅取 [原始需求](BRIEF.md) 与 [起始工程](starter/)。该工程加载真实航图、坐标和键鼠输入，可试航，规则留给开发者实现。
- 评测者另取 [参考成品](reference/)、[Agent 试玩与百分制评分表](AGENT.md)、[设计改版、开发轨迹与反馈](JOURNAL.md) 和 [来源及授权](SOURCES.md)。评测和日志不能传给解题者。
- 根目录运行以下命令。前两项返回 0。最后一项故意要求漏弹后仍为 2 耐久，应出现 1 !== 2 并以 1 退出，独立于通过套件。

```sh
node --test
node checks/replay.mjs proof/hold.json proof/win.json proof/idle.json proof/miss.json proof/realtime.json
node checks/wrong.mjs
```

从 reference 内也可执行 `node --test`。回放只按输入和逻辑步驱动原引擎，到最后才对照输出，忽略仅用于显示的船头方向及暂停标志。可将参数换成新导出的 JSON。命令、环境、退出码见 [运行输出](proof/verify.txt)。其中本机目录替换为 &lt;repo&gt;。

**可选的浏览器复验**使用 Python 3.13.3、Playwright 1.59.0 和已有 Chromium 可执行文件。将下方第一个参数替换成实际路径，第二个参数需为尚不存在的目录。脚本依次启动两个本地服务，再关闭服务。实测日志见 [浏览器记录](proof/run.txt)。pytest 8.3.4 仅用于附加的打包验证。

```sh
python -B checks/browser.py "<Chromium 可执行文件>" new-run
python -B -m pytest tests/ -q
```

浏览器使用真实键鼠事件。静置局和实时胜局按正常时钟运行。精确局暂停浏览器时钟，使用游戏公开的键盘步进功能，未改写状态。航迹中的 t 是已经完成的逻辑步数，输入在下一步结算前生效。实时局开火步号会随设备负载略变。

## 验收对照

|验收项|原始需求及实现|实测与通过条件|
|---|---|---|
|1. 一道完整的「俯视角射击·浏览器原生 Canvas/WebGL」题：原始需求、起始工程/素材、运行环境、参考成品齐全。|R1，两个目录的 index.html、serve.mjs、level.json、chart.mjs 和上方环境说明|T1 初态与缩放映射。独立启动后起始工程可移动、点击，参考版进入待命。[试航](proof/starter.png) · [待命](proof/ready.png)|
|2. 参考工程能在所述环境运行，游戏可玩、任务可验收。|R2–R6，reference/app.mjs 输入与插值、reference/engine.mjs 状态推进|T2 牵引变速和断缆。实时局第 902 步入港，耐久 2，拦截 6。T6 静置第 383 步沉没，R 后回到 0 步、耐久 2、弹 9、空历史。[实时胜局](proof/realtime.json) · [沉没](proof/idle.png) · [重开](proof/restart.json)|
|3. 至少一种验收材料（可执行测试或 Agent 试玩含 rubric），两种更佳。|R7，reference/mission.test.mjs、checks 及 AGENT.md|[7 项规则测试全部通过](proof/rules.txt)，另有半自动逐步验收和实时局。100 分表须至少 85 分并满足全部硬条件。T4 空射、冷却、弹尽，故意错误断言以 1 退出。|
|4. 每项验收对应原始需求，有明确达标条件。|R3–R7，T3、T5、T6、T7 与逐步操作日志|[500 步](proof/hold.json)拦一漏一余 1 耐久、8 发、x=880；[839 步](proof/closed.json)闭闸，[840 步](proof/open.json)开闸 x=881.6，[902 步](proof/win.json)余 1 耐久进港。错射局[329 步](proof/miss.json)沉没。末潮及时接缆获胜，低速错过。|
|5. 附工程与素材来源及授权说明。|R8，SOURCES.md 逐项列出自有部分、工具和许可|原创航图及虚构数据，不分发第三方软件。授权覆盖 AI 模型训练与评测、内部分析、改写加工及衍生造题。|

范围为一款桌面键鼠单关游戏。单局最长 26 个模拟秒，两次开闸分别持续 3 秒和 2 秒，暂停不计时。未覆盖移动端触控、跨浏览器兼容性或真人体验统计。
