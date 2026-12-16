# 正式站源码发现：发布阻塞

- Change：`chg_7ce0ddc6b0694b42aff6`（`strat-2026-12-15-bfccb5e5`）
- Task：`task_ace734170eb94fe59f0c`
- 仓库：`robot19960122-web/bpm-changer`
- 固定基线：`53f2e460c6b0bb0cdee0bb9102b10da0353b47db`；平台证据显示它是当前 `main` 的 HEAD，未证明它对应线上部署。
- 已记录的发布目标：`bpmchanger.com`，Cloudflare Worker `bpm-changer`。仍由 Shipsite 部署合并后的版本，本轮未核验线上部署身份。

## 已验证的仓库事实

固定基线的仓库快照仅包含以下文件：

| 路径 | 证据 |
| --- | --- |
| `README.md` | 仅说明项目是在线音频节拍编辑器；没有源码位置、构建命令或部署版本引用。 |
| `.github/workflows/shipsite-check.yml` | 构建检查通过 `inputs.version_id`（传入 `SHIPSITE_VERSION_ID`）和检查 ID 获取待检版本的封存源码，不以当前仓库检出内容为构建输入。工作流还定义了平台调度的只读会话，但定义本身不提供会话访问权限、生产版本 ID 或源码。缓存步骤对 `package-lock.json` 和 `.next/cache` 的引用不能证明本站存在该锁文件或采用特定框架。 |

平台提供的唯一命名历史查询是 `bfccb5e5`：GitHub API 返回 422（`No commit found for SHA: bfccb5e5`）。该短标识不能作为本仓库已验证的提交或生产源码引用；这也不证明其他历史或平台备份不存在。本轮没有获得其他可读历史、生产部署记录或封存源码。

## 未确认的恢复路径和生产一致性

没有可追溯到当前生产部署的源码，因此不能确认依赖清单、锁文件、构建配置、实际 `/` 入口、其他路由、资源、音频处理实现或统计接入的精确路径。现有八小节、节拍器示例及保持音高的试听行为均未取得可与生产版本核对的源码或部署证据。不得将 `index.html`、工作流中的缓存路径或静态抓取页面当作恢复依据。

## 上报 Shipsite：所需只读材料

请提供 `bpmchanger.com` 当前指向的 Worker `bpm-changer` 的部署记录，包含生产 deployment/version ID，以及它与 Shipsite `version_id`、完整源码提交 SHA 或封存备份标识之间的对应关系。请同时提供该版本的封存源码只读访问、对应源码历史的只读检出，或带可验证清单与校验值的完整备份。材料须包含构建输入的精确文件树、依赖及锁定信息、构建配置和命令，以及路由与资源清单；请提供可用于对照的同版部署产物或其清单与哈希。仅有编译产物或页面 HTML 不足以恢复可构建源码。

请一并提供当前并行统计改动的配置来源及版本关联，或由平台确认其如何注入部署。任何后续恢复都须保留当前 `main` 和并行统计改动，不以旧源码覆盖统计配置。以下是 Shipsite 设置提供的预期值，并非仓库或线上实测结果：GA4 `G-SN7432CV71`、Clarity `zrt0fe0372`、Cloudflare `7fc54966a1144fcabc0928a4a3ad6a32`、GTM `GTM-T7BZTGCG`、Plausible `https://plausible.shipsolo.io/js/script.js`（域名 `bpmchanger.com`）。本轮仅新增此发现记录，不修改现有文件、统计设置或部署目标。

## 后续验收仍未完成

本轮停止恢复、修改站点和发布，不重复尝试、不另开 Change。仅在 Shipsite 补齐可验证材料后，才在同一 Change 中按核实的精确路径恢复源码。除恢复所需文件外，站点改动限于在 `/` 的 `What the numbers mean` 内新增英文小节 `What BPM should I enter for 0.75× speed?`：围绕 `audio speed changer`，自然沿用 `tempo changer` 和 `bpm changer`，解释目标 BPM 等于原始 BPM 乘以速度倍率（`112 × 0.75 = 84`），并指引用户在原工具中打开本地 MP3 或 PCM WAV，核对 `Original BPM`，在 `Target BPM` 中输入 `84`，试听保持音高的结果。不新增付费墙、价格或升级提示。

源码恢复及构建、指定小节实现、桌面和移动端工具可用性及保持音高试听、预览与正式站除该小节外的内容和资源及其他路由一致、统计保留，均未验收。只有构建及预览验证通过后才可由 Shipsite 发布，并在发布后复核正式首页。此发现记录不是功能交付。
