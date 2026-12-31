# Sustina-App Glossary

Canonical Turkish and English domain vocabulary for the single-context **Sustina-App** repository (`AGENTS.md`, `docs/agents/domain.md`). Technical specs, types, and code remain in English; user-facing UI copy and domain labels use the canonical Turkish terms defined below.

When naming a concept in issues, specs, refactors, or tests, use these terms and avoid listed synonyms.

## Operations & Loss Analytics

**Tesis** (*Facility*):
A physical kitchen or production site within which losses and by-product streams are scoped. The catalog defines Maslak (`maslak`, default), Üretim Testi (`test`), and Kartal (`kartal` — intentionally omitted from demo loss measurements so `hasData` is `false`).
- Anchor: `Facility` (`src/shared/types/index.ts:38-43`), `FACILITIES` (`src/shared/data/mockData.ts:16-20`), `demoMeasurements` (`src/shared/data/lossAnalytics.ts:86`)
- _Avoid_: şube, fabrika, lokasyon, site (when referring to the `Facility` entity)

**İstasyon** (*Station*):
An operational line or area inside a **Tesis** where food prep, processing, packaging, or cleanup occurs (`paketleme`, `dolum`, `pisirme`, `soguk-meze`, `hazirlik`, `bulasikhane`, `depo`). `kesim` appears as an additional key in the station loss matrix, `RECENT_LOSS_EVENTS`, and the Stations & Shifts view rather than in `STATIONS`.
- Anchor: `Station` (`src/shared/types/index.ts:45-54`), `STATIONS` (`src/shared/data/mockData.ts:37-45`), `STATION_LOSS_MATRIX` (`src/shared/data/mockData.ts:133-142`), `RECENT_LOSS_EVENTS` (`src/shared/data/mockData.ts:227`), `src/features/stations-shifts/StationsShiftsPage.tsx:20`
- _Avoid_: hat, bölüm, departman (when referring to the `Station` entity)

**Vardiya** (*Shift*):
A scheduled daily operating window used to segment operational loss events (`shift-1` 06:00–14:00, `shift-2` 14:00–22:00 marked `isActive: true`, `shift-3` 22:00–06:00), plus the `all` (`Tüm Gün`) aggregate filter.
- Anchor: `Shift` (`src/shared/types/index.ts:56-64`), `SHIFTS` (`src/shared/data/mockData.ts:30-35`)
- _Avoid_: mesai, dönem, seans

**Ürün Grubu** (*Product Group*):
The food product classification used to slice loss analytics (`hot`, `cold`, `bakery`, `meat`), plus the `all` (`Tüm Ürün Grupları`) aggregate filter.
- Anchor: `ProductGroup` (`src/shared/types/index.ts:66-69`), `PRODUCT_GROUPS` (`src/shared/data/mockData.ts:22-28`)
- _Avoid_: ürün kategorisi, menü grubu (reserve "kategori" for **Kayıp Kaynağı**)

**Kayıp Kaynağı** (*Loss Source / Loss Category*):
One of the five fixed operational food-loss classifications (`asiri-uretim`, `fire-bozulma`, `proses-kaybi`, `ellecleme-depolama`, `kalite-reddi`), each permanently mapped to `--chart-1` through `--chart-5` regardless of filter or sort order.
- Anchor: `LossCategory` (`src/shared/types/index.ts:71-82`), `LOSS_CATEGORIES` (`src/shared/data/mockData.ts:47-108`)
- _Avoid_: atık türü, fire türü (generic catch-alls; `Fire / Bozulma` is one specific category)

**Kayıp Ölçümü** (*Loss Measurement*):
A dated observation for a single **Tesis**, **Ürün Grubu**, and day recording `processedKg` (nullable) and kilograms lost per **Kayıp Kaynağı**. Used to compute scoped totals, rates, and period-over-period comparisons without conflating missing data with measured zero.
- Anchor: `LossMeasurement` (`src/shared/data/lossAnalytics.ts:10-16`), `summarize` (`src/shared/data/lossAnalytics.ts:107-127`), `selectLossAnalytics` (`src/shared/data/lossAnalytics.ts:154-223`)
- _Avoid_: canlı telemetri, tahmini sıfır, boş ölçüm (for a measured zero)

## Reports

**Kayıp Raporu (Anlık Görüntü)** (*Loss Report Snapshot*):
A plain shallow-copied, CSV-exportable snapshot of a scoped **Kayıp Ölçümü** aggregation created at report-generation time (`buildLossReport` / `lossReportCsv`). Uses UTF-8 BOM, `;` delimiter, CRLF endings, formula-injection neutralization, and explicit `Kayıt var` vs `Veri yok` status.
- Anchor: `buildLossReport` (`src/shared/data/lossReport.ts:3-15`), `LossReportSnapshot` (`src/shared/data/lossReport.ts:17`), `lossReportCsv` (`src/shared/data/lossReport.ts:19-41`), `GeneratedReport.lossSnapshot` (`src/shared/types/index.ts:126`)
- _Avoid_: canlı rapor, dinamik tablo (snapshots stay frozen after creation)

**Planlanmış Rapor** (*Scheduled Report*):
A recurring report schedule fixture (`Haftalık`, `Aylık`, `3 Aylık`) displayed in the Reports screen (`Aktif` / `Duraklatıldı`). Currently read-only demo configuration, not backed by a live scheduler.
- Anchor: `ScheduledReport` (`src/shared/types/index.ts:129-138`), `INITIAL_SCHEDULED_REPORTS` (`src/shared/data/mockData.ts:303`)
- _Avoid_: otomatik görev, cron raporu

## By-Product Market

**Yan Ürün Akışı** (*By-Product Stream*):
A named output material stream from a **Tesis** (e.g., `Meyve posası`, `Kahve telvesi`, `Sebze artığı`) carrying an optional `sourceRecordId`, nullable `weeklyQuantityKg`, delivery frequency (`Haftalık` | `Aylık`), and nullable `moisturePercent`.
- Anchor: `ByProductStream` (`src/shared/types/index.ts:17-26`), `DEMO_BY_PRODUCT_STREAMS` (`src/features/by-product-market/data/byProductDemo.ts:16-56`)
- _Avoid_: atık kalemi, stok ürünü, ilan (a stream exists before any **İlan Taslağı** is created)

**İlan Taslağı** (*Listing Draft*):
A browser-local pilot draft derived from a **Yan Ürün Akışı** that has a `sourceRecordId`, storing any locally entered measured moisture override. It is not published to an external marketplace.
- Anchor: `ListingDraft` (`src/features/by-product-market/data/byProductPilot.ts:22-25`), `createListingDraft` (`src/features/by-product-market/data/byProductPilot.ts:118-122`)
- _Avoid_: yayındaki ilan, aktif satış ilanı

**Alıcı Profili** / **Demo Alıcı Profili** (*Buyer Profile / Demo Buyer Profile*):
Illustrative buyer acceptance criteria (`material`, `regions`, `frequency`, `minimumWeeklyKg`, optional `maximumMoisturePercent`) used to rehearse condition checks. Demo profiles are **not** real or confirmed buyers.
- Anchor: `DemoBuyerProfile` (`src/shared/types/index.ts:28-36`), `DEMO_BUYER_PROFILES` (`src/features/by-product-market/data/byProductDemo.ts:62-104`)
- _Avoid_: doğrulanmış alıcı, onaylı müşteri, aktif talep

**Yerel Alıcı Talebi** (*Local Buyer Demand*):
A user-recorded buyer demand stored locally in the browser (`sustina-pilot:v1:demand:*`), optionally linked to a `companyId`. It counts as confirmed demand only when `confirmation: { source, date }` is explicitly recorded.
- Anchor: `BuyerDemand` (`src/features/by-product-market/data/byProductPilot.ts:5-8`), `saveDemand` (`src/features/by-product-market/data/byProductPilot.ts:96-110`)
- _Avoid_: doğrulanmış alıcı (unless `confirmation` with both `source` and `date` is present), demo profil

**Şirket Adayı / Şirket Önerisi** (*Company Candidate / Company Suggestion*):
A publicly sourced organization entry from the static catalog (`COMPANY_CATALOG`, capped at `COMPANY_LIMIT = 5` per suggestion response). Server-side Gemini ranking (`method: 'ai'`) may only select and order supplied catalog IDs; it must never invent companies or infer confirmed demand. Missing/`MY_GEMINI_API_KEY` config or runtime errors fall back deterministically to catalog order (`method: 'catalog'`), whereas valid JSON containing only empty or unknown IDs yields `{ ids: [], method: 'ai' }`.
- Anchor: `CompanyCandidate`, `COMPANY_CATALOG`, `COMPANY_LIMIT`, `catalogCandidates`, `validCompanyIds` (`src/features/by-product-market/data/byProductCompanies.ts:1-85`), `server/companySuggestions.ts:8,18-55`
- _Avoid_: yapay zekâ eşleşmesi (as confirmed buyer), doğrulanmış alıcı, yeni keşfedilen şirket

**Eşleştirme / Koşul Kontrolü** (*Matching / Condition Evaluation*):
Deterministic rule-based comparison (`compareByProduct`) checking a **Yan Ürün Akışı** against an **Alıcı Profili** or **Yerel Alıcı Talebi** across `Yan ürün türü`, `Haftalık miktar`, `Teslim sıklığı`, `Kabul bölgesi`, and optional `Nem oranı`. Produces three states: `met` (`Karşılanıyor` / `Demo koşulları karşılanıyor` / `Koşullar karşılanıyor` for local demand), `missing` (`Bilgi eksik`), and `unmet` (`Karşılanmıyor` / `Koşulu karşılamıyor` profile status label), where `unmet` overrides `missing`.
- Anchor: `MatchStatus`, `formatWeeklyQuantity`, `compareByProduct` (`src/features/by-product-market/data/byProductMatching.ts:3-75`), `statusStyles` / `profileStatusLabels` / `profileLabel` (`src/features/by-product-market/components/BuyerComparisonPanels.tsx:13-23,29-31`)
- _Avoid_: otomatik onay, kesin uygunluk (for demo profiles), yüzde puanı (matching is condition-based, not a black-box score)

**Görüşme Kaydı / Pilot Gözlemi** (*Conversation / Pilot Observation*):
Browser-local rehearsal records persisted under `sustina-pilot:v1:` tracking outreach notes, recorded buyer replies (`Kabul edildi`, `Ek bilgi istendi`, `Reddedildi`), and pilot usability observations (`candidateFound`, `gapUnderstood`). Recording an entry never sends an external message.
- Anchor: `REPLY_LABELS`, `Conversation`, `PilotObservation`, `prefix` (`src/features/by-product-market/data/byProductPilot.ts:27-56`)
- _Avoid_: gönderilmiş e-posta, canlı CRM kaydı, sunucu kaydı

## Runtime Data Mode

**Demo Ortamı / Pilot Provası** (*Demo Mode / Pilot Rehearsal*):
The application's current operational data posture: dated, static sample datasets (`LOSS_DEMO_REFERENCE_DATE = '2024-12-31'`, `TODAY_PILOT.date = '2024-10-24'`, `STATION_DEMO_DAY = '24 Eki 2024'`) combined with browser-local persistence (`sustina-pilot:v1:*`, `sustina_reports`, `sustina_notif_prefs`). **Note:** Firebase Google Auth is *not* in a demo mode; it initializes eagerly from `firebase-applet-config.json` (see `docs/adr/0001-feature-based-architecture.md`).
- Anchor: `src/shared/layout/Sidebar.tsx:114-116`, `src/features/by-product-market/ByProductMarketPage.tsx:197,307`, `src/shared/data/lossAnalytics.ts:4`, `src/features/today/data/todayOperations.ts:5`, `src/features/stations-shifts/data/stationOperations.ts:5`, `docs/UX-CONTRACT.md:3`
- _Avoid_: canlı veri, gerçek zamanlı telemetri, Firebase demo modu

## Critical Distinctions

| Concept A | Concept B | Required Distinction |
| --- | --- | --- |
| Missing measurement (`hasData: false`, `lossRatePercent: null`, `moisturePercent: null`) | Measured zero (`hasData: true`, `totalLossKg: 0`) | Render `'Veri yok'` / `'Kayıt yok'` / `'Ölçüm yok'` for missing values; never substitute `0`. |
| Missing prior comparison (`category.previousLossKg: null`, `previousTotalLossKg: null`) | Zero prior change (`0`) | When either current or prior period is incomplete (`comparable` false), render `'Veri yok'` for `category.previousLossKg: null` (`src/features/loss-sources/LossSourcesPage.tsx:225`), `'Önceki dönem verisi yok'` for `previousTotalLossKg: null` (`src/features/loss-sources/LossSourcesPage.tsx:31,134,149`), and `'Karşılaştırılabilir dönem verisi yok'` / `'Önceki dönem için karşılaştırılabilir ölçüm yok.'` (`src/features/trends/TrendsPage.tsx:139,164`). |
| **Demo Alıcı Profili** / **Şirket Adayı** | Confirmed **Yerel Alıcı Talebi** | Never label demo profiles or catalog companies as verified buyers; require `confirmation: { source, date }`. |
| AI ranking (`method: 'ai'`) | Inventing companies | Gemini only selects/reorders supplied `COMPANY_CATALOG` IDs (`validCompanyIds`); failures fall back to `method: 'catalog'`. |
| Dated demo data (`2024-10-01` – `2024-12-31`) | Live facility telemetry | Always frame loss analytics, events, and pilot streams as demo/rehearsal data. |
