# dsh-trip-kit

[![npm version](https://img.shields.io/npm/v/dsh-trip-kit?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-trip-kit)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-trip-kit?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-trip-kit?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的多式联运（航班/高铁/博物馆/酒店）行程编排与物理可行性校验插件：确定性拦截国内航班 90 分钟、国际航班 150 分钟、高铁换乘 30–45 分钟缓冲不足、时间重叠与博物馆周一闭馆雷区，支持离线行程缓存与 RFC 5545 `.ics` 导出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部行程校验、离线缓存与 `.ics` 日历生成均在本地运行，零行程隐私上报）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（行程段落与可行性冲突告警会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-trip-kit`（Cordis 行 ID `perrylink-trip-kit`）面向高频差旅人士与自由行用户。纯大模型排出的行程往往“纸上很美、落地赶不上”——比如把国博排在周一闭馆日、或只在起飞前留了 45 分钟赶飞机。本插件充当轻量级确定性**物理可行性守门员**：自动按日期编排多式联运段落，逐段校验交通接驳缓冲与闭馆规则，支持将确认后的行程离线缓存在本地以应对机场/高铁弱网环境，并一键导出标准 `.ics` 文件导入手机日历。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

2. 确认 profile 中已挂载 `perrylink-trip-kit`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-trip-kit'
```

### 装完后第一句试试

> 帮我校验这份 1 月 4 日北京出差行程（上午 9:00-12:00 国家博物馆，13:00 首都机场飞上海）在物理时间上是否可行，标出所有换乘或闭馆冲突，并导出一个离线 `.ics` 日历文件。

卸载请执行 `dsh plugin --profile <name> remove dsh-trip-kit`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **硬性交通接驳缓冲校验**：
  - 国内航班起飞前至少 **90 分钟** 值机安检缓冲；
  - 国际航班起飞前至少 **150 分钟** 出境值机缓冲；
  - 高铁同站换乘至少 **30 分钟**、跨站换乘至少 **45 分钟**。
- **博物馆周一闭馆拦截**：自动识别排在周一且未显式标注 `openOnMonday: true` 的博物馆行程，避免白跑一趟。
- **时间重叠负间隙检测**：精准捕捉跨段重叠冲突并计算重叠分钟数。
- **弱网离线缓存与 RFC 5545 `.ics` 导出**：一键落盘本地 JSON 行程卡与跨平台标准日历文件。

## 工作原理

`trip_plan_multimodal` 对各行程段按 UTC 时间排序分组并自动调用 `trip_verify_transfers` 输出结构化冲突清单（`TIME_OVERLAP`、`DOMESTIC_FLIGHT_BUFFER_TOO_SHORT`、`INTL_FLIGHT_BUFFER_TOO_SHORT`、`HSR_TRANSFER_BUFFER_TOO_SHORT`、`MONDAY_MUSEUM_CLOSURE`）；确认无误后经 `trip_cache_itinerary` 与 `trip_export_ics` 原子落盘。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `trip_plan_multimodal` | R0（只读） | 按日期编排航班/高铁/酒店/景点段落并自动运行物理可行性校验 |
| `trip_verify_transfers` | R0（只读） | 单独核验转乘缓冲、时间重叠与博物馆周一闭馆冲突 |
| `trip_cache_itinerary` | R1（本地写入/读取） | 保存或加载离线 JSON 行程缓存，应对弱网/飞行模式 |
| `trip_export_ics` | R1（本地写入） | 将已校验行程导出为标准 RFC 5545 `.ics` 手机日历文件 |

## 配置

```yaml
- insert:
    - id: perrylink-trip-kit
      name: 'dsh-trip-kit'
```

## 安全边界、权限与已知限制

- **不代订机酒车票**：专注物理可行性校验、离线缓存与日历导出，不触发任何支付或订票交易。
- **实时航变/晚点提示**：缓冲规则基于计划时刻表计算，出发当日仍应以航司及 12306 实时动态为准。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **某些博物馆周一其实照常开放（如法定节假日）怎么办？**
  在该行程段传入 `openOnMonday: true` 即可放行，不会误报。
- **酒店入住时段和白天的景点重叠会误报时间冲突吗？**
  不会。校验器已专门排除 `kind: 'hotel'` 住宿跨天段落，避免误报重叠。
- **导出的 `.ics` 支持 iPhone、安卓和 Outlook 日历吗？**
  支持，严格遵循 RFC 5545 标准格式与幂等 `UID`。

## 生态与互操作

可与 `dsh-cal`（直接同步至 CalDAV 日历）、`dsh-expense-pack`（出差归来一键打包报销发票）及 `dsh-keyseam` 协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-trip-kit`
<!-- /automd:footer -->
