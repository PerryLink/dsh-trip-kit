# dsh-trip-kit

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的多式联运（航班/高铁/博物馆/酒店）行程编排与物理可行性校验插件：确定性拦截国内航班 90 分钟、国际航班 150 分钟、高铁换乘 30–45 分钟缓冲不足、时间重叠与博物馆周一闭馆雷区，支持离线行程缓存与 RFC 5545 `.ics` 导出。**

> 兼容性：DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生依赖 · 详见 [市场详情（中文）](docs/MARKET-zh.md) / [Market Detail (EN)](docs/MARKET-en.md)

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

2. 确认 profile 中已挂载 `perrylink-trip-kit`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-trip-kit'
```

装完后可直接试一句：`帮我校验这份 1 月 4 日北京出差行程（上午 9:00-12:00 国家博物馆，13:00 首都机场飞上海）在物理时间上是否可行，标出所有换乘或闭馆冲突，并导出一个离线 .ics 日历文件。`

## 核心能力

- **硬性交通接驳缓冲校验**：国内航班起飞前至少 **90 分钟**、国际航班至少 **150 分钟**、高铁同站换乘至少 **30 分钟** / 跨站换乘至少 **45 分钟**。
- **博物馆周一闭馆拦截**：自动识别排在周一且未显式标注 `openOnMonday: true` 的博物馆行程。
- **时间重叠负间隙检测**：精准捕捉跨段重叠冲突并计算重叠分钟数（已排除 `kind: 'hotel'` 跨天住宿误报）。
- **弱网离线缓存与 RFC 5545 `.ics` 导出**：一键原子落盘本地 JSON 行程卡与跨平台标准日历文件。

## 命令与工具

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `trip_plan_multimodal` | R0（只读） | 按日期编排航班/高铁/酒店/景点段落并自动运行物理可行性校验 |
| `trip_verify_transfers` | R0（只读） | 单独核验转乘缓冲、时间重叠与博物馆周一闭馆冲突 |
| `trip_cache_itinerary` | R1（本地写入/读取） | 保存或加载离线 JSON 行程缓存，应对弱网/飞行模式 |
| `trip_export_ics` | R1（本地写入） | 将已校验行程导出为标准 RFC 5545 `.ics` 手机日历文件 |

## 配置

零额外配置键，安装后通过 `cordis.patch.yml` 自动挂载（Cordis ID：`perrylink-trip-kit`）：

```yaml
- insert:
    - id: perrylink-trip-kit
      name: 'dsh-trip-kit'
```

## 安全边界与已知限制

- **双轴隐私边界**：全部行程校验、离线缓存与 `.ics` 生成均在本地离线运行（`Plugin Local-Only`）；行程段落与冲突告警进入宿主 LLM 上下文（`Egress: Unknown (Host-Managed)`）。
- **不代订机酒车票**：不触发任何支付或订票交易；出发当日请以航司与 12306 实时动态为准。
- **生态协同**：可与 `dsh-cal`、`dsh-expense-pack`、`dsh-keyseam` 协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
