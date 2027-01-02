# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness용 멀티모달 일정 편성 및 물리적 실행 가능성 검증 플러그인입니다. 국내선 90분·국제선 150분·고속철 30–45분 환승 여유 부족, 시간 중복, 박물관 월요일 휴관을 결정론적으로 감지하며 오프라인 캐시와 RFC 5545 `.ics` 내보내기를 지원합니다.**

> 호환성: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 네이티브 의존성 없음

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

프로필에 `perrylink-trip-kit`가 마운트되었는지 확인한 뒤 대화에서 일정 검증과 `.ics` 내보내기를 실행하세요.

## 핵심 기능

- **교통 환승 버퍼 검증**: 국내선 90분, 국제선 150분, 고속철 동일역 30분 / 타역 45분 버퍼 부족 차단.
- **월요일 휴관 및 시간 중복 탐지**: `openOnMonday: true`가 없는 월요일 박물관 일정과 구간 중복을 감지(호텔 숙박 오탐 제외).
- **오프라인 캐시 및 `.ics` 내보내기**: 로컬 JSON 일정 저장 및 표준 RFC 5545 캘린더 파일 생성.

## 명령어 및 도구

| 도구명 | 권한/위험 | 용도 |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (읽기 전용) | 항공·고속철·호텔·명소 일정을 날짜별로 정렬하고 물리적 실행 가능성 검증 |
| `trip_verify_transfers` | R0 (읽기 전용) | 환승 버퍼, 시간 중복, 박물관 월요일 휴관 단독 검증 |
| `trip_cache_itinerary` | R1 (로컬 읽기/쓰기) | 오프라인 JSON 일정 캐시 저장/불러오기 |
| `trip_export_ics` | R1 (로컬 쓰기) | 검증된 일정을 표준 RFC 5545 `.ics` 파일로 내보내기 |

## 설정

추가 설정 키가 필요 없으며 `cordis.patch.yml`(Cordis ID: `perrylink-trip-kit`)로 자동 마운트됩니다.

## 보안 경계 및 제한 사항

- 모든 검증과 내보내기는 로컬 오프라인에서 수행되며 항공권/숙소 예약이나 결제를 실행하지 않습니다.
- 출발 당일에는 항공사 및 철도 실시간 운항 정보를 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
