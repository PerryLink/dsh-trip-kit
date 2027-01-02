# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness 向けのマルチモーダル旅程編成・物理的実現可能性検証プラグイン。国内線 90 分・国際線 150 分・高速鉄道 30〜45 分の乗換余裕不足、時間重複、博物館の月曜休館を決定論的に検出し、オフラインキャッシュと RFC 5545 `.ics` 出力に対応します。**

> 互換性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ネイティブ依存ゼロ

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

`perrylink-trip-kit` のマウントを確認後、チャットから旅程の妥当性検証と `.ics` 出力を実行できます。

## コア機能

- **交通乗換バッファ検証**：国内線 90 分、国際線 150 分、高速鉄道（同一駅 30 分 / 別駅 45 分）の余裕不足を検出。
- **月曜休館・時間重複検出**：`openOnMonday: true` 未指定の月曜博物館予定や区間重複を自動警告（ホテル宿泊の誤検知を除外）。
- **オフラインキャッシュと `.ics` 出力**：ローカル JSON 旅程保存および標準カレンダーファイル出力。

## コマンドとツール

| ツール名 | 権限/リスク | 用途 |
| --- | --- | --- |
| `trip_plan_multimodal` | R0（読取専用） | フライト・高速鉄道・ホテル・観光を日付別に編成し実現可能性を検証 |
| `trip_verify_transfers` | R0（読取専用） | 乗換バッファ・時間重複・月曜休館を検証 |
| `trip_cache_itinerary` | R1（ローカル読み書き） | オフライン JSON 旅程キャッシュを保存・読み込み |
| `trip_export_ics` | R1（ローカル書込） | 検証済み旅程を RFC 5545 `.ics` として出力 |

## 設定

追加の設定キーは不要です。`cordis.patch.yml`（Cordis ID: `perrylink-trip-kit`）により自動マウントされます。

## セキュリティ境界と制限事項

- すべての検証とファイル出力はローカルオフラインで実行され、予約・決済は行いません。
- 出発当日は航空会社や鉄道のリアルタイム運行情報をご確認ください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
