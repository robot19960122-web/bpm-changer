# 网站定位与本地分支整合（2026-12-19）

## 产品定位（源码证据）

BPM Changer（正式配置域名 bpmchanger.com）是免费、无需账号、在浏览器处理音频的速度编辑器。主要用户是需要放慢伴奏、循序提速的乐器练习者；舞蹈练习及音乐节奏调整属于可适用场景推断，并非已验证用户画像。核心流程为打开 MP3/PCM WAV、估算或填写原 BPM、设置目标 BPM、保持音高处理、试听对照、导出 PCM WAV。源码限制为 100 MiB、最多双声道，解码能力取决于浏览器。音频处理没有上传步骤；网站另有统计与联系接口，不能据此声称网站完全不发网络请求。

现有公开内容：首页工具、使用流程、格式与设备内存说明、节奏与时长算例、试听建议，以及 About、Contact、Privacy、Terms、Cookies。免费是当前首页定位，仓库内通用付费组件不构成已上线付费服务的证据。

依据：content/home.json、content/about.json、components/native/TempoTool.tsx、public/audio/tempo-worker.mjs、lib/site-config.json、wrangler.toml。

## 整合依据

共享入口与规范 v1.10 已读取，本次适用 RELEASE-001 和 SEO-001。初始仓库无根 AGENTS.md、无 docs/site-standards.md；共享站点注册表检索未找到本站条目，没有创建或修改注册记录。

开始时本地只有 main，工作区干净，main 与 origin/main 均为 2a897e4。fetch 后检查全部远端分支。按提交时间最新的是 origin/shipsite/change-chg-a36f8f3c9e2a4341b481-v1（c738569，12 月 19 日），但仅有源码恢复说明；最新完整网站源码在 origin/shipsite/run_3a71559c-792（1982878，12 月 13 日）。

先合入较早完整源码分支，再合入最新完整源码，最后合入其他尚未被覆盖的分支提交，保留历史。两个独立源码快照造成 8 处 add/add 冲突；审阅快照间全部差异后保留较新版本的首页循环练习说明、类型修复、付费组件修复、统计事件接口和生产域名/限速配置。未部署或应用数据库迁移。

整合后修复 ProductionAnalytics.tsx 的 gtag 参数类型错误，并增加开发与构建产物、环境文件的 Git 忽略规则。

## 验收与边界

- npm ci --ignore-scripts --no-audit --no-fund 成功。
- npm run build 成功，包含 TypeScript、静态生成与 postbuild。
- worker.mjs、backend/events.mjs、独立 detector.js 的 node --check 通过；git diff --check 通过。
- 所有列出的分支头均为本地 main 的祖先，无遗漏分支。
- 独立 content/free-bpm-detector HTML 文件已保留，但没有接入 Next 路由；ProductionAnalytics.tsx 已保留但未被引用。不在本次分支整合中扩展实现。
- 历史源码发现报告描述当时缺源码的事实；本次恢复后不可把它们当作当前文件清单。
- 默认配置仍有预览域名及模板字段，生产域名依赖正式构建环境覆盖；本次普通构建不作为正式 SEO 发布验收。正式发布前需核对渲染元数据、页面路由和线上版本。
- 未执行浏览器音频处理回归、未核验真实用户画像或当前生产版本；未推送、未部署、未触发 IndexNow。

## 已检查分支

| 分支 | 提交 | 提交时间 |
| --- | --- | --- |
| origin/shipsite/change-chg-a36f8f3c9e2a4341b481-v1 | c738569 | 2026-12-19 05:57:29 +0000 |
| origin/shipsite/task-4341b481-46edae07-a1 | c7138a6 | 2026-12-19 05:57:25 +0000 |
| origin/shipsite/change-chg-bc016242c12f4ab2a673-v1 | 67282e3 | 2026-12-17 02:34:13 +0000 |
| origin/shipsite/task-4ab2a673-4062b989-a1 | a0fc05f | 2026-12-17 02:34:08 +0000 |
| origin/shipsite/change-chg-analytics-eef6e44f-v2 | f3a05fa | 2026-12-16 06:01:27 +0000 |
| origin/shipsite/change-chg-2c18a8205f584e7eaa81-v1 | f5f769b | 2026-12-16 05:17:39 +0000 |
| origin/HEAD | 2a897e4 | 2026-12-16 04:52:38 +0000 |
| origin/main | 2a897e4 | 2026-12-16 04:52:38 +0000 |
| origin/shipsite/change-chg-438931a8e6b948978bc1-v3 | 719baf4 | 2026-12-16 04:47:28 +0000 |
| origin/shipsite/task-4e7eaa81-4fe59f0c-a1 | b04ea2a | 2026-12-16 01:34:43 +0000 |
| origin/shipsite/task-eef6e44f-47c5a317-a1 | 0f8e1f6 | 2026-12-16 01:25:42 +0000 |
| origin/shipsite/change-chg-analytics-eef6e44f-v1 | 9d0d98f | 2026-12-16 01:14:09 +0000 |
| origin/shipsite/task-eef6e44f-44d0b3e4-a1 | e79ca4c | 2026-12-16 01:13:57 +0000 |
| origin/shipsite/change-chg-7ce0ddc6b0694b42aff6-v1 | de019ec | 2026-12-15 06:57:40 +0000 |
| origin/shipsite/change-chg-7ce0ddc6b0694b42aff6-v2 | de019ec | 2026-12-15 06:57:40 +0000 |
| origin/shipsite/task-4b42aff6-468fa4a2-a1 | 7e064de | 2026-12-15 04:18:44 +0000 |
| origin/shipsite/task-48978bc1-41d88905-a1 | 4fee700 | 2026-12-15 03:05:14 +0000 |
| origin/shipsite/change-chg-438931a8e6b948978bc1-v2 | 5d22fef | 2026-12-15 03:02:50 +0000 |
| origin/shipsite/task-48978bc1-4e878b15-a1 | d0da886 | 2026-12-14 04:18:32 +0000 |
| origin/shipsite/change-chg-438931a8e6b948978bc1-v1 | c014554 | 2026-12-14 04:07:04 +0000 |
| origin/shipsite/task-48978bc1-4ad2a8d7-a1 | 2705db1 | 2026-12-14 04:06:56 +0000 |
| origin/shipsite/run_3a71559c-792 | 1982878 | 2026-12-13 15:45:16 +0000 |
| origin/shipsite/run_48f6a7e9-214 | 84ae0ee | 2026-12-12 17:52:45 +0000 |
| origin/shipsite/run_81d7c117-1b3 | a5df6c6 | 2026-12-12 05:54:44 +0800 |
