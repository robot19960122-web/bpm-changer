# Carefree 样曲来源与 Finder 基线取证

变更：`strat-2026-12-22-eada4475`；任务：`task_68a55a19aca043b2a01c`。本报告只分析固定基线 `56cdfd591180e95a88fbfd8eb51968712544c72a` 的可读仓库快照。平台标记该提交为默认分支头，但未证明它就是线上版本；平台查询 `eada4475` 返回 HTTP 422，不能将其作为可读提交或发布凭证。本轮未运行应用、未读取 WAV 二进制、未访问外部原曲页面或生产环境。文案优化尚未实施。

## 样曲路径、构建与生产来源

| 证据位置 | 可证事实及边界 |
| --- | --- |
| `components/native/registry.tsx` 的 `nativeRoutes`；`components/native/FinderPage.tsx` | `/bpm-finder` 由 `FinderPage` 渲染，`BpmFinder` 位于主标题和导语后、正文各节前。 |
| `components/native/BpmFinder.tsx` 的 `sample()`；`components/native/TempoTool.tsx` 的 `loadExample()` | 两个工具都请求同源 `/audio/carefree-excerpt.wav`，成功后用响应体创建名为 `Carefree.wav`、类型为 `audio/wav` 的 `File`。这证明请求和命名方式，不证明响应内容、可用性或音源身份。 |
| 固定基线匹配文件索引：`public/audio/carefree-excerpt.wav` | 路径在索引中，正好符合 Next `public/` 目录的静态 URL 约定。这是仓库内静态文件来源的线索，不是文件字节、哈希、时长或已打包的证明。 |
| `asset-manifest.json`；`lib/static-assets.json`、`lib/static-assets.ts`、`scripts/emit-static-assets.mjs` | 前者本版只列两张实体 SVG；后组只映射和生成 `/__shipsite/static/` 下的 recipe CSS。均无此 WAV 映射；这些清单不枚举全部 `public/` 文件。 |
| `scripts/prepare-media-assets.mjs`；`scripts/media-runtime/manifest.json`、`scripts/media-runtime/NOTICE.txt` | 该流程按清单下载并校验转录运行时、模型及其许可证，输出到 `public/__shipsite/media`。清单无 Carefree，通知也不是该曲授权证据；该脚本不生成 `/audio/carefree-excerpt.wav`。 |
| `package.json` 的 `scripts`；快照附带的 `next.config.ts`、`wrangler.toml`；`worker.mjs` 的 `fetch()`；`scripts/artifact-manifest.mjs` | `next build` 配合静态导出到 `dist`；仓库 Worker 对该非 API 路径走 `env.ASSETS.fetch(request)`，配置的 `ASSETS` 来自 `dist`，可见代码没有 WAV 专用重写或外部代理。`prebuild`、`postbuild` 列出的钩子不直接声明生成该曲；不能仅由命令名称证明未展开的脚本或平台封装行为。产物清单脚本只遍历已有文件、记录路径、大小及 SHA-256，不生成音频；本轮没有取得其实际输出。 |

因此，本版可定位的来源是 `public/audio/` 下的静态输入，预期随静态导出交给 `ASSETS`；未发现所审阅路径有外部资源映射或专用 WAV 生成步骤，不把这一判断外推到未见的构建步骤或线上。Shipsite 应提供未改基线的隔离构建产物清单或等价记录，核对源码 WAV、`dist/audio/carefree-excerpt.wav` 和预览 URL 响应体的大小及 SHA-256；若不一致或缺项，补交实际资源注入、转换或映射的出处与产物记录，不生成替代样曲。

生产目标仍为 `bpmchanger.com`、Cloudflare Worker `bpm-changer`，由 Shipsite 部署合并版本。`docs/shipsite/changes/chg_7ce0ddc6b0694b42aff6/source-discovery.md` 与 `docs/shipsite/changes/strat-2026-12-17-b5d39c86-production-source.md` 是较早基线上的来源发现记录：它们指向按 Shipsite 版本获取封存源码的机制，但未提供线上部署到源码的映射，也没有该 WAV 的线上资产记录。当前快照能定位实现，不代表线上已确认一致，也不能由清单缺项推断线上样曲不存在。由 Shipsite 提供当前生产 Worker 部署/版本 ID 到可读源码 SHA 或封存版本的映射、对应产物或资产清单与 WAV 校验记录，并另行核对 Finder、样曲与 Changer 的实际表现是否与隔离预览一致；无法核实来源时，保留现有功能不动。本任务不需要生产访问权限。

## 四项取证门槛

| 门槛 | 当前状态 | Shipsite 需补充的材料或访问 |
| --- | --- | --- |
| 原曲来源与 CC BY 3.0 授权 | **未核验，只有源码声明和线索。** `BpmFinder.tsx` 的 `finder-credit` 署名 Kevin MacLeod，链接 [Incompetech 曲目页（ISRC USUAN1400037）](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) 和 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，并称已截成 20 秒。`TempoTool.tsx` 的 `data-shipsite-example-credit` 使用相同链接和本地化字段。通用许可链接本身不证明该录音按此版本授权。 | 提供作者或权利方的曲目发布页及原始下载来源、查验日期和可归档的授权原文，明确把《Carefree》这份录音与 CC BY 3.0 对应；核对署名、许可链接和裁剪说明。如原页面不可读，提供同等可追溯的权利方证据。 |
| 精确 20 秒节选身份 | **未核验。** 仅见路径索引和裁剪声明，无文件字节、音频元数据或原曲对应记录。 | 提供固定基线的原样 WAV 字节（或可只读取得的同版产物）、文件大小及 SHA-256、实际编码、采样率、声道、帧数和精确时长；提供授权原始录音的来源及标识、节选在原曲的起止点、裁剪或转码记录，或可复核的音频对齐证据。用哈希把实际测试输入与预览响应体对应起来。 |
| 未改基线 Finder 实测与交接 | **缺失。** `docs/local-ui-acceptance.md` 的 `Functional verification` 记载一次历史浏览器样曲结果为 97 BPM；未绑定本固定 SHA、精确 WAV 哈希、浏览器采样设置或 Finder→Changer 文件交接结果，不能充作本次实测或预期值。 | 提供固定 SHA 的完整可运行工作副本及锁定依赖、构建依赖访问或同版隔离预览，以及可复跑的浏览器会话和下述记录。 |
| 独立十五秒数拍 | **缺失。** 可读材料没有同一 WAV 的计数窗口、拍点明细、计数或复核记录。历史报告和教学算例均不能替代。 | 提供对同一已验明 WAV 的试听条件；在不参考检测读数的情况下取一段连续稳定的 15 秒，由独立复核者记录下述计数证据。 |

## 未改基线实测与独立复核记录要求

1. **版本与入口**：在改文案前运行固定 SHA。记录 Shipsite 构建/预览版本（如适用）、构建和启动命令、依赖锁定状态、Node/npm、浏览器及操作系统版本、运行日期和预览来源。`package.json` 指定 Node `>=22.13.0`、Next `16.4.5`，索引列出 `package-lock.json`；这些不是实际运行环境。记录浏览器本地使用额度或会话状态；样曲按钮与本机文件导入均走分析并可能消耗 Finder 额度，用隔离会话避免前一次成功影响后一次。分别验证样曲按钮和本机选文件主流程，记录拖放行为。记录样曲请求状态、实际文件名、大小、类型和哈希；如本机流程使用其他文件，同样记录其精确输入身份。
2. **采样与分析设置**：`BpmFinder.tsx` 的 `analyze()` 用未显式指定采样率的 `AudioContext.decodeAudioData` 解码，检查 MP3/PCM WAV 文件入口和限制，截取解码后的索引 0 声道、从开头最多 90 秒，以 `{analyze, sampleRate}` 发给模块 Worker `/audio/tempo-worker.mjs`，超时 30 秒。`public/audio/tempo-worker.mjs` 调用同目录 `analyze-tempo.mjs` 的 `estimateTempo([analyze], sampleRate)`；后者用 `round(sampleRate/100)` 作为 hop，每四个原采样点取一点构成起音包络并做滞后相关，按代码的偏好与阈值选峰、取整并返回 `bpm` 和 `uncertain`。记录实际输入编码采样率、`AudioContext` 与解码缓冲区采样率、解码声道和帧数、实际送入的声道、截取范围及帧数、相应 hop 和 Worker/分析器版本。不得用文件头采样率代替实际解码率。
3. **检测输出**：记录实际 Worker 的 `bpm`、`uncertain` 或错误，及 UI 显示的数值或告警，并附可查验的日志、截图或等价记录。`BpmFinder.tsx` 对不确定、非有限或非正值给出重试提示，源码内的不确定回退值不是用户成功结果。本固定基线的检测输出和界面记录均缺失。
4. **独立数拍**：先独立听选稳定区间，记录同一 WAV 哈希、区间在节选内的起止时间、正常播放倍率、所数的练习脉冲（主拍或细分）、边界规则（例如起点计入、终点不计）、逐拍时间或可复核敲拍标记、总拍数、拍数 × 4 的换算值、复核者和日期。保留原始计数并在完成后与 Finder 输出比较，说明是否一致或可能是半拍/双拍，不以检测值倒推计数。当前无区间、拍点、计数或比较结果。
5. **交接**：`BpmFinder.tsx` 的 picker 和 drop 把本机 `File` 交给 `analyze()`；结果页 `Change tempo` 调用 `saveAudioTransfer(selected.current, result.bpm)` 后导航至 `/?audioTransfer=<id>`。`lib/audio-handoff.ts` 用 IndexedDB 存 `File` 和 BPM，引用有效期十分钟、读取后删除；URL 不含音频字节。`registry.tsx` 将 `/` 注册给 `HomePage`；Changer 接收端见 `TempoTool.tsx` 的挂载 effect：取出并移除 URL 参数，读出文件并加载，以同一估值初始化起始和目标 BPM，防止自动重估覆盖。`#original-bpm` 的 `onChange` 可手动修正起始值。隔离预览应记录 Finder 的文件和估值、Changer 读取到的文件名及字节一致性、两字段的初始实值、参数清理及起始值编辑后的表现，确认不须重新选文件且重估不覆盖手改值。样曲和本机文件的交接实测均缺失。

## 下一轮文案边界与版面验收

`content/bpm-finder.json` 的 `sections[id=finder-workflow].items` 依次是 `Choose your audio`、`Confirm the pulse`、`Carry it into Changer`。`FinderPage.tsx` 按数组顺序逐项渲染，每项是一个 `<h3>` 加一个正文 `<p>`；单改现有条目的 `body` 不能产生两个同级标题。证据齐全且线上来源与预览可核对后，只在原 `Confirm the pulse` 的位置将该单项换为两个相邻同结构条目，保留两侧条目和其余 JSON 字段，不改渲染器：

1. **Count the beat for 15 seconds**：说明用录音中的稳定段数足 15 秒，再乘 4 得到每分钟拍数；让英文 `audio bpm counter` 自然出现在对工具估值与手数复核的说明中。
2. **When 80 and 160 both fit**：明确是教学算例，15 秒数 20 拍得到 80 BPM，数 40 拍得到 160 BPM；选择符合练习动作的脉冲，不把细分误当主拍，不把任一数字写成 Carefree 实测。

现有源码让 H1 后只有一个导语段，`heroText` 当前却有两句；一个段落不等于一句提示。唯一允许的内容修改不包括 `heroText`，不能顺手缩短。Shipsite 须在隔离预览检查 H1 后至多一句短提示，以及 320×568 CSS 像素和记录实际尺寸的桌面首屏在不滚动时可见本机选文件入口；同时核对工具后两个新标题的顺序和交接回归。`docs/local-ui-acceptance.md` 的 `Design and content` 只有 390×844 Finder 截图记录及桌面首页检查，不能证明上述 Finder 首屏条件。如果同版预览仍显示两句或输入不在首屏，应报告验收与编辑边界的冲突并停止，由 Shipsite 明确处置，不扩大补丁。

**实施门槛**：先补齐原曲及许可、精确节选身份、可复现的未改基线检测及交接、独立数拍四项证据，并核对生产来源与预览行为。任一项缺失即停止内容实施并列明缺项，不替换功能。下一轮唯一可改的产品内容是 `content/bpm-finder.json` 中原 `Confirm the pulse` 的位置；其他内容、本地化、首页、路由、工具、资源、统计、价格、权限及部署目标均保持不变。本轮只新增本发现报告，不是内容优化交付。
