# 首页样曲署名后重复句：来源发现报告

变更：`strat-2026-12-22-ca03e7a5`。**发现结论：仓库路径已定位，正式站可编辑来源未绑定，暂停文案修改。** 本轮只记录只读发现，不是文案修复，也不代表预览或上线验收。

## 版本与证据边界

- 本轮固定基准：`8ce55b7d7f481f172a5062ca5df604b01bdf672f`。平台记录默认分支头为 `6f46c316f295`，落后固定基准一个提交，未列出文件差异；两者都不能用来认定正式站服务版本。
- 上轮围绕 `56cdfd591180` 的调查提示：仓库内容中的同名旧句在 `heroText`，不在署名后的 `toolSummary`。下文以本轮快照重新核对该结论；`56cdfd591180` 的提交差异不是当前整树，也不是上线回执。平台未能将 `ca03e7a5` 解析为可读提交（GitHub API 422）。
- `docs/shipsite/changes/strat-2026-12-17-b5d39c86-production-source.md` 与 `docs/shipsite/changes/strat-2026-12-19-ca03e7a5-source-discovery.md` 记录的是更早的 `2a897e4e6f869d21fe296938ab201e72230310e3`。其缺源码结论不能套用到本轮；其记录的 Shipsite 版本密封源码机制是追溯线索，不是本次生产构建采用了内容覆盖的证据。
- 正式站 `bpmchanger.com`、Cloudflare Worker `bpm-changer`、由 Shipsite 部署合并，是现有承载记录。任务简报确认正式站有指定重复，但未附带绑定到服务版本的原始响应、DOM 或构建材料；本轮未独立访问正式站。不因仓库未见该相邻文本而否定线上现象。

## 固定基准：首页加载与渲染

1. `lib/site-config.ts` 从 `lib/site-config.json` 读配置并规范化路径；配置中 `/` 的 `contentKey` 为 `home`，主语言为 `en`，`locales` 为空。`app/page.tsx` 使用 `findRoute("/") ?? siteConfig.routes[0]`；页面和 `generateMetadata()` 分别以同一键和路由调用 `loadPageContent`，页面把结果传入 `PageRenderer`。`app/[...path]/page.tsx` 的静态参数排除主语言根路由，另处理内页及配置的本地化路由，不是当前英文 `/` 的入口。
2. `lib/content-loader.ts` 按 `contentKey`、规范化路由派生键的顺序从构建工作目录读取 `content/<候选>.json`。对根路由，两候选都是 `home`。首个可解析且 `h1` 为字符串的文档经 `sanitizePageContent` 整体返回，不逐字段与路由合并；都未命中才由 `lib/content.ts` 的 `contentFromRoute` 用路由标题、描述兜底，无 `toolSummary`。仓库签入的 `content/home.json` 是未被覆盖的工作树中的首选文件，不是加载器的最后一级路由兜底。若 Shipsite 构建工作树在读取前另行生成或覆盖同一路径，加载器将读取当时的文件；当前可见调用链没有远程内容源或叠加第二份摘要的分支，尚无证据表明本次生产实际发生了覆盖。
3. `lib/content.ts` 的 `sanitizePageContent` 先展开原对象，再清理 `h1`、`heroText`、章节及 FAQ 等；`toolSummary` 虽未在 `PageContent` 类型中声明，仍由对象展开保留，不经过 `heroText` 的清理，也不会跟 `heroText` 拼接。`components/PageRenderer.tsx` 按规范化路径查 `nativeRoutes`，`components/native/registry.tsx` 将 `/` 注册到原生 `HomePage`；渲染器把 `content` 直接传给原生页面。当前实现对未注册的非重定向路由报错，不以配置中的 composition 代替首页。

| 位置 | 固定基准的文件、字段与原文 |
| --- | --- |
| 主标题及标题提示 | `components/native/HomePage.tsx` 调用 `<HeroTool title={content.h1} intro={content.heroText}>`。`content/home.json` 的 `h1` 是 `BPM Changer`；`heroText` 是 `Change audio tempo while keeping the original pitch. Free: one result per day, up to 10 MB and 3 minutes per file.` 这是传给标题区的一条 intro 字符串，包含两个句子，不是署名后的文字。 |
| 文件入口与节拍设置 | `HomePage` 的第一个 `HeroTool` 子项为 `<TempoTool t={t} />`。`components/native/TempoTool.tsx` 在 `ToolFrame`（`id="tool"`）的输入区放置 `input#audio[data-tool-input="audio"]`，接受 MP3/WAV；文件选择按钮调用该输入，拖放也进入 `load`。同区还有 `#original-bpm` 和 `#target-bpm`。这是源码位置，不是首屏可见性实测。 |
| 样曲与署名 | `TempoTool.tsx` 在 `ToolFrame` 后渲染 `.tempo-example`，内有样曲按钮和 `p[data-shipsite-example-credit]`，使用 `toolExampleTrack`、`toolExampleAttribution`、`toolExampleLicense`、`toolExampleEdit` 等 UI 字符串及曲目、许可链接。署名仍在 `TempoTool` 内，和外层摘要是不同边界。 |
| 署名后的摘要与新开场句 | `HomePage.tsx` 在整个 `TempoTool` 后、仍在 `HeroTool` 内，检查 `toolSummary` 是否存在且为字符串，再渲染一个 `<p>{content.toolSummary}</p>`。`content/home.json` 的整个 `toolSummary` 是 `Use this BPM changer online for free without signing up to set a target BPM, preview the new tempo at the original pitch, and download a PCM WAV file.` 句号后字段结束，没有紧接的旧句。它是仓库中与简报关键词及位置相符的新句，尚不能认定为正式站新句的逐字副本。 |
| 待删旧句的边界 | 简报指的是样曲署名后、含 `bpm changer online` 的新开场句紧接的 `Change audio tempo while keeping the original pitch.`。本轮仓库快照在这个位置没有该旧句；上方 `heroText` 的同文出现已定位，但明确不是删除对象。固定基准只证明后工具摘要的消费位置，不能证明正式站的重复来自同一个字段，还是来自另一个相邻节点。 |
| 工具下方解答 | `HomePage.tsx` 在 `HeroTool` 闭合后遍历 `content.sections`；`content/home.json` 中首节 `id: "tool"` 渲染为 `id="tempo-guide"`，标题 `Will I need to retune if I speed up the backing track?`，由该节 `body` 与 `items` 提供解答和说明。后续章节、计划卡与 FAQ 也在工具之后，不是 `toolSummary` 的一部分。 |

## 构建产物与实际服务路径

- `package.json` 声明 Node `>=22.13.0`；`npm run build` 的 `prebuild` 准备 PDF/媒体、优化图像并运行 `scripts/emit-static-assets.mjs`，随后 `next build` 根据 `next.config.ts` 的 `output: "export"`、`distDir: "dist"` 静态导出。按配置追踪，根页应核对 `dist/index.html` 及相关 RSC 载荷；本轮没有该基准的实际导出件。`scripts/emit-static-assets.mjs` 写的是 recipe CSS 和 `lib/static-assets.json`，`lib/static-assets.ts` 与 `PageRenderer` 用它决定链接 CSS 还是内联，不负责选择首页文案。`postbuild` 平铺 RSC 载荷文件名、生成 CSP 清单并暂存 Stretch 资源；可见的 `scripts/flatten-rsc-payloads.mjs` 只改载荷路径，不改正文。未提供的脚本实现和平台构建输入不能从脚本名推定。`scripts/artifact-manifest.mjs` 可记录产物的路径、类型、字节数和 SHA-256 并输出清单摘要，不提供本次实际产物或上线证明。
- `wrangler.toml` 配置 `worker.mjs` 为入口，生产与预览的 `ASSETS` 均指向各自部署的 `dist`，`run_worker_first = true`。固定基准的 `worker.mjs` 在重定向和 API 分流后把普通 HTTPS 根页请求交给 `env.ASSETS.fetch(request)`，包装返回状态和响应头，沿用 `response.body`；该路径不读 `content/home.json`，不选择或拼接摘要。`X-Shipsite-Worker-Version`（有版本绑定时）标识 Worker 版本；HTML 的 `meta[name="shipsite-version"]` 来自 `PageRenderer.tsx` 的 `NEXT_PUBLIC_SHIPSITE_VERSION_ID`，未设置时为 `unversioned`。两者含义不同，单凭任一标记都不能把线上文案定位到可编辑文件。

## 正式来源阻塞：Shipsite 需补充的材料

1. 提供带 UTC 时间的 `https://bpmchanger.com/` 原始响应（状态、响应头、HTML）和对应的可见 DOM 片段，保留样曲署名、新句及旧句的完整文本和顺序，标明两句是同一段落还是相邻节点；保留可用的 Worker 版本头和 HTML 版本标记。若只在运行后的 DOM 可见，也需记录负责渲染该节点的资源和复现条件。
2. 提供该请求实际命中的 `bpm-changer` Worker 版本及部署记录、服务代码来源、`ASSETS` 产物版本，并关联到 Shipsite 发布/构建 ID 和可读的仓库提交或密封源码快照。提供实际根页导出件及其清单或摘要；若发生构建注入、覆盖或后续产物变换，提供步骤、实际输入和变换前后的对应产物。仅凭仓库配置、最新合并或独立预览不能反推正式站部署。
3. 提供构建时实际读取的首页内容快照（本链路候选为构建工作树的 `content/home.json`），以及生成它的可编辑来源路径、字段、修订和映射。将正文章节/字段对应到导出 HTML/RSC 和正式站可见节点，并在同源隔离预览中复现。若证据表明旧句确在有效 `toolSummary` 内，只改写入该字段的上游源；若它来自相邻节点，先确认该节点的具体可编辑字段和句界，再做等价的单句删除。当前不能指定正式站可编辑源，不能拿签入的 `content/home.json`、生成产物或渲染器代改。

## 运行、样本与实测证据

| 项目 | 已有证据 | 待补（均未通过本轮验收） |
| --- | --- | --- |
| 可运行基线 | `package.json` 提供 Node 要求、构建和预览脚本。`docs/local-ui-acceptance.md` 与 `docs/project-control.md` 记载历史本地静态导出、浏览器验收及配额测试。 | 缺本固定基准和生产映射版本的依赖安装、构建命令及环境、产物标识、隔离预览地址和同源对照记录。历史通过不能转记为本轮通过。 |
| 样本来源与授权 | `TempoTool.tsx` 请求 `/audio/carefree-excerpt.wav`，作为 `Carefree.wav`（`audio/wav`）加载；署名链接指向 Incompetech 曲目（ISRC `USUAN1400037`）和 `CC BY 3.0`。这些是曲目及许可线索。 | 缺实际 WAV 字节与摘要、源录音到剪辑的对应与剪辑参数、适用授权及署名/改编条件的核对记录。若改用自制采样，提供权属或授权声明、生成器版本、准确参数及文件摘要。 |
| 准确输入与 BPM | `lib/site-config.json` 的 `toolSpecs[id=tempo-change].acceptance[id=slower-wav]` 声明 `shipsite-test-music.wav`（`audio/wav`），内嵌 Base64 `UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=`，该 WAV 头的 `data` 长度是 0，不能把字面夹具当成可播放的重放样本。原始 `120`、目标 `96` 是合同输入。旧文档记载 `Carefree.wav` 经 Finder 估为 `97`，交接后 Changer 两字段均显示 `97`，不是本次变速设置。 | 缺本轮使用的有效原始文件或精确生成参数、实际填写的原始和目标 BPM，以及是否手动更正估计值的记录。若执行端替换空夹具，需交接替换规则与实际字节。 |
| 原调试听与保存设置 | `TempoTool.tsx` 以 `target / original` 向 `/audio/tempo-worker.mjs` 传比例及通道和采样率，界面默认播放调整结果，可切换原音对照；下载复用调整结果的 WAV URL，命名为 `<源文件名去扩展名>-<目标BPM>bpm.wav`。零移调及 PCM WAV 是工具合同描述。`slower-wav` 的 `96 BPM`、`0:05`、播放/暂停和 WAV 至少 `4.9` 秒均是预期。 | 缺本轮的执行设置和回放记录：环境、选文件入口、两 BPM、调整/原音选项、播放及保存操作、下载文件身份和媒体参数。需要以同一持续音与节拍/时长对照验证原调，不以播放成功或文件扩展名代替实测。 |
| 实测输出 | 历史记录称 Changer 样曲生成成功并计一次用量；Finder 的 `97 BPM` 及合成节拍 `90/120/150 BPM` 是旧检测记录，不是本轮 Changer 实测输出。 | 缺本轮试听结果、输入/输出音高与节拍或时长测量、实际下载 WAV 的格式、时长和文件摘要；没有可引用的本轮结果。 |
| 独立复核与页面验收 | 历史 UI 材料记载 390×844 移动截图和 1440×1100 桌面检查；无本轮独立复核。 | 缺独立复核人、时间、版本与样本摘要、原始操作/测量证据；缺 320×568 与桌面首屏截图或布局记录、隔离预览与正式上线回执。 |

## 下一轮最小改动与验收

- 只有在正式来源映射闭合、基线和授权可复现样本可用后，才在确认的可编辑源中删除署名后新开场句紧接的 `Change audio tempo while keeping the original pitch.`，以及因删除多出的相邻分隔空白。保留新句、署名及其余英文文案和本地化，不新增标题、段落或按钮。不要删除 `heroText` 中的同文句，不使用客户端去重、全局替换、隐藏样式、重写渲染器或修改导出件规避来源定位。
- 保留既有路由、统计加载与同意逻辑、样曲及文件选择、原始与目标 BPM、原调试听和 WAV 保存流程。不改 `/bpm-finder`、音频逻辑或生产承载配置。
- 对已绑定的基线及隔离预览比较文案和可见 DOM，确认指定局部仅剩新句所含的一次原调说明，其他可见内容不变。检查标题后至多一句短提示、320×568 和桌面首屏无需滚动即可见并操作文件选择入口、解答仍在工具下方。当前签入的 intro 含两句；生产对应状态待核。若绑定后仍不满足标题或布局要求，单列冲突并暂停，不借单句删除扩大范围。
- 用同一授权样本与准确设置记录预览前后及上线后的流程和输出，交接独立复核。Shipsite 按原路径部署合并，并关联预览和上线的版本、产物及实际响应；核对上线仍只删除指定句、统计和流程保持原样。本轮无修复、预览或上线结果。
