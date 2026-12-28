# 工程、素材与授权清单

## 自有部分

下列原创部分由本次委托的 AI 开发代理使用 OpenAI Codex（GPT-6）从空目录编写。没有导入现成游戏、模板、图片、商标、音频、外部字体文件或第三方引擎。题材、地名、装备及关卡数据为虚构。玩法目标和交付类别来自委托，具体题面由开发代理撰写。两工程重用的是本题自行绘制的同一幅航图。

|内容与位置|制作方式与用途|
|---|---|
|BRIEF.md、AGENT.md、README.md、JOURNAL.md、本清单|本题需求、操作、评分及实验记录，人工可读 Markdown|
|starter、reference 内 index.html 和 style.css|原生布局、内联原创 SVG 航标、系统字体调用，无字体分发|
|两目录的 chart.mjs、level.json|手写路径、固定种子形状与色块生成海面、岛屿、炮台、码头、航标、两艘艇和弹效。坐标、警戒区、潮汐和波次为原创数值设计|
|两目录的 app.mjs、engine.mjs、serve.mjs|起始工程输入、规则接口、参考版模拟与绘制联接、仅本地使用的白名单服务器|
|reference/mission.test.mjs、checks 下三项脚本、tests/test_bundle.py、pytest.ini|本题测试与回放程序。Git 配置文件仅用于换行及交付范围管理|
|proof 目录|本题程序运行产生的截图、事件与操作 JSON、运行输出。画面由本题代码渲染，未采集真实玩家或生产业务数据|

**授权声明**　在交付方有权许可的范围内，允许委托方及其受托处理方永久、全球、非独占、免另付许可费地复制、存储、运行、审阅和使用以上原创题面、源代码、美术、数据、测试、日志、截图和成品，用于 AI 模型训练与评测、内部分析、改写加工、标注、组合修改、制作衍生版本及衍生造题。该授权涵盖上述用途所需的内部传递和处理。原有第三方工具权利仍由各自权利人保有。

## 仅用于运行或验证的工具

不随工程分发以下软件及其源码、安装包或许可副本。运行时没有 npm 依赖。工具由使用方自行提供，各自条款见来源。

|工具与实测版本|作用|来源与许可|
|---|---|---|
|Node.js 22.23.1|本地 HTTP、内置测试和重放|[Node.js](https://github.com/nodejs/node/blob/main/LICENSE)，MIT 及所列组件许可|
|Chromium Headless Shell 161.0.8219.4|Canvas 2D 浏览器|[Chromium](https://chromium.googlesource.com/chromium/src/+/main/LICENSE)，BSD 风格及各组件许可|
|Python 3.13.3|可选验证|[Python](https://docs.python.org/3.13/license.html)，PSF 及所列组件许可|
|Playwright for Python 1.59.0|可选浏览器驱动|[Playwright](https://github.com/microsoft/playwright-python/blob/main/LICENSE)，Apache-2.0|
|pytest 8.3.4|可选打包测试|[pytest](https://github.com/pytest-dev/pytest/blob/main/LICENSE)，MIT|

本题未使用开源或购买的美术素材。浏览器根据本机可用字体排版，字体外观可能有差异。
