# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的多式聯運行程編排與物理可行性校驗外掛：確定性攔截國內航班 90 分鐘、國際航班 150 分鐘、高鐵 30–45 分鐘緩衝不足、時間重疊與博物館週一閉館，支援離線快取與 RFC 5545 `.ics` 匯出。**

> 相容性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生相依

## 快速上手

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

確認 `perrylink-trip-kit` 已掛載後，即可在對話中校驗行程可行性並匯出 `.ics` 日曆檔。

## 核心能力

- **交通接駁緩衝校驗**：檢查國內航班 90 分鐘、國際航班 150 分鐘、高鐵同站 30 分鐘 / 跨站 45 分鐘緩衝。
- **週一閉館與時間重疊偵測**：自動標示未設定 `openOnMonday: true` 的週一博物館行程並排除飯店跨日誤報。
- **離線快取與 `.ics` 匯出**：原子儲存本地 JSON 行程卡與標準 RFC 5545 日曆檔。

## 指令與工具

| 工具名 | 權限/風險 | 用途 |
| --- | --- | --- |
| `trip_plan_multimodal` | R0（唯讀） | 按日期編排多式聯運段落並自動校驗可行性 |
| `trip_verify_transfers` | R0（唯讀） | 獨立核驗轉乘緩衝、時間重疊與週一閉館 |
| `trip_cache_itinerary` | R1（本地讀寫） | 儲存或讀取離線 JSON 行程快取 |
| `trip_export_ics` | R1（本地寫入） | 匯出標準 RFC 5545 `.ics` 日曆檔 |

## 配置

無需額外設定鍵，透過 `cordis.patch.yml` 自動掛載（Cordis ID：`perrylink-trip-kit`）。

## 安全邊界與已知限制

- 全部校驗與匯出均在本機離線執行，不代訂機酒車票、不觸發支付。
- 緩衝規則依表定時刻表計算，出發當日請以實際班次動態為準。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款。
