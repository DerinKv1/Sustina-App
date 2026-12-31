# Sustina App

`Sustina-MVP` uygulamasının **davranışını değiştirmeden**, okunabilirlik ve bakım kolaylığı için özellik bazlı (*feature-based*) yeniden düzenlenmiş halidir.

## Hızlı Başlangıç

```bash
npm install
npm run dev
```

Ortam değişkenleri için `.env.example` dosyasını `.env` olarak kopyalayıp gerekli anahtarları doldurun. `GEMINI_API_KEY` yalnızca sunucu tarafında (`server/companySuggestions.ts`) kullanılır.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Yerel geliştirme sunucusu (`http://localhost:3000`) |
| `npm run typecheck` | TypeScript tip kontrolü (`tsc --noEmit`) |
| `npm run test` | Birim testlerini çalıştırır (`src/**/*.test.ts`) |
| `npm run build` | Üretim derlemesi (`dist/`) |
| `npm run check` | `typecheck` + `test` + `build` tek komutta |

## Klasör Yapısı

Her ürün alanı kendi klasöründe toplanır. Bir ekranı değiştirmek istediğinizde yalnızca ilgili `src/features/<özellik>/` klasörüne bakmanız yeterlidir.

```text
Sustina-App/
├── docs/
│   ├── DESIGN.md                  # Tasarım sistemi ve görsel kurallar
│   └── UX-CONTRACT.md             # Kullanıcı deneyimi sözleşmesi
├── public/
│   ├── sustina-logo.png
│   └── sustina-logo.svg
├── server/
│   └── companySuggestions.ts      # Sunucu tarafı şirket önerisi endpoint'i (Gemini)
├── src/
│   ├── app/
│   │   ├── App.tsx                # Ana uygulama kabuğu ve sayfa yönlendirmesi
│   │   ├── AppContext.tsx         # Global uygulama state'i
│   │   └── main.tsx               # Giriş noktası
│   ├── assets/
│   │   └── sustina-logo.png
│   ├── features/
│   │   ├── today/                 # Bugün ekranı
│   │   ├── loss-sources/          # Kayıp Kaynakları ekranı ve analiz grafikleri
│   │   ├── trends/                # Analiz & Trendler ekranı
│   │   ├── by-product-market/     # Yan Ürün Pazarı (eşleştirme, pilot takip, şirket adayları)
│   │   ├── stations-shifts/       # İstasyonlar & Vardiyalar ekranı
│   │   ├── reports/               # Raporlar (şablonlar, tablolar, yeni rapor modalı)
│   │   └── settings/              # Ayarlar (profil, veri kaynakları, Google Workspace, bildirimler)
│   ├── shared/
│   │   ├── charts/                # Yeniden kullanılabilir grafik primitifleri (izole)
│   │   ├── components/            # Ortak UI bileşenleri (ConfirmModal, Logo, Reveal, vb.)
│   │   ├── data/                  # Ortak mock veri, kayıp analizi ve rapor yardımcıları
│   │   ├── layout/                # Sidebar ve TopBar
│   │   ├── lib/                   # Yardımcı fonksiyonlar (utils.ts)
│   │   ├── services/              # Google Auth & Workspace servisleri
│   │   └── types/                 # Paylaşılan TypeScript tipleri
│   └── styles/
│       └── index.css              # Tailwind v4 tema ve global stiller
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Path Alias

`@/*` alias'ı doğrudan `./src/*` klasörüne işaret eder. Örneğin:

- `@/app/AppContext` → `src/app/AppContext.tsx`
- `@/features/reports/components/ReportTemplatesGrid` → `src/features/reports/components/ReportTemplatesGrid.tsx`
- `@/shared/data/lossAnalytics` → `src/shared/data/lossAnalytics.ts`

## Vercel'de Yayınlama

Bu repo `vercel.json` ve `api/byproduct/company-suggestions.ts` ile doğrudan Vercel'e deploy edilmeye hazırdır:

1. Vercel Dashboard'da **Add New → Project** seçip `DerinKv1/Sustina-App` reposunu bağlayın.
2. Build ayarları `vercel.json` üzerinden otomatik algılanır (`install`: `npm ci`, `build`: `npm run build`, `output`: `dist`).
3. İsteğe bağlı olarak **Environment Variables** bölümüne ekleyin:
   - `GEMINI_API_KEY`: Yapay zekâ destekli şirket önerileri için (tanımlanmazsa uygulama otomatik olarak katalog tabanlı önerilere düşer).
   - `GEMINI_MODEL`: Varsayılan `gemini-flash-latest`.
4. **Deploy** butonuna tıklayın.

