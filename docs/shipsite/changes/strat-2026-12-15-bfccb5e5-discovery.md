# 首页与 BPM 工具源码发现

## 已确认的事实

- 固定基准为 `bedd4a5b56be0b26c4ffb73e40adb130e7f1cc36`。平台确认它是当前默认分支头；本轮提供的匹配文件清单仅列出 `README.md` 和 `.github/workflows/shipsite-check.yml`。
- `README.md` 仅将 `bpm-changer` 描述为在线音频节拍编辑器，未指向首页 `/`、现有 BPM 工具的实现或站点构建命令。
- `.github/workflows/shipsite-check.yml` 的 `check` 作业将工作流输入 `version_id` 传给 `SHIPSITE_VERSION_ID`，并调用 `shipsite-link --ci-check`。工作流注释说明该作业下载并构建待检查版本的封存源码，而非构建当前 checkout；稀疏检出的 `/package-lock.json` 仅用于缓存键，不能据此确认固定版本中存在该文件或据此定位站点构建入口。
- 同一工作流的 `session` 和 `read-session` 作业调用 `shipsite-link --agent-session`，并传入版本 ID。工作流注释说明会话使用相应版本的工作副本，但文件中没有可追溯到具体首页或工具源码的路径，也没有本轮可直接读取的源码版本标识。
- 平台在此仓库查询 `bfccb5e5` 时返回 HTTP 422（`No commit found for SHA`）。本轮不能用它定位源码，这也不能证明其他仓库或 Shipsite 版本中没有源码。

## 缺失信息与最小访问条件

在当前固定版本的可读快照中，无法定位 `/` 的页面入口、现有 BPM 工具实现或可直接运行的站点构建入口。缺少这些源码，就无法在保留首页其余内容的前提下实施变更，也无法从代码核对现有工具的导入和试听流程。

下一轮需要 Shipsite 提供与当前生产站点对应、可读取并可作为补丁基准的源码版本：可以是准确的源码仓库及完整提交 SHA，也可以是可提供同等工作副本的 Shipsite 版本 ID。最小读取范围应覆盖 `/` 的页面及其内容来源、现有工具的接入与相关实现，以及定位和构建该版本所需的清单、脚本和配置；写入范围仅需覆盖实际承载首页文案的文件。不需要额外的生产部署权限。

## 下一轮实施要求

- 扩充现有首页 `/`，主文案自然覆盖 `audio speed changer`，并融入 `tempo changer` 和 `bpm changer`。新增可见标题：**What BPM should I enter for 0.75× speed?**
- 说明目标 BPM 等于 `original BPM × speed`，并显示 `112 × 0.75 = 84`：原始 BPM 为 112 时，0.75× 速度对应目标 BPM 84。
- 指引用户使用首页现有工具打开本地 MP3 或 PCM WAV，核对原始 BPM，输入目标 BPM（示例为 84），再试听保持音高的变速结果。
- 保留首页其余内容。不得创建替代首页、模拟工具、付费入口、价格或升级优惠；涉及价格时只能以套餐合约为准，本次不新增价格内容。
- 不修改工作流或部署目标。任务记录的生产站点为 `bpmchanger.com`，Cloudflare Worker 为 `bpm-changer`；仍由 Shipsite 部署合并后的版本并另行核验线上站点。

本报告仅记录发现与实施前提，不是首页功能交付。
