# Sustina App

- Kullanıcıyla Türkçe konuş. Yeni arayüz metinlerinde mevcut Türkçe terminolojiyi kullan.
- React, TypeScript, Vite ve özellik bazlı (`src/features/<feature>/`) yapıyı koru. Mevcut bileşenleri, stilleri ve animasyon için Motion'ı önceliklendir.
- `@/` alias'ı `./src/` klasörüne işaret eder (`@/app/...`, `@/features/...`, `@/shared/...`).
- Yan Ürün Pazarı için `src/features/by-product-market/` klasöründen başla. Şirket önerisi sunucu kodu `server/companySuggestions.ts` dosyasındadır.
- Şirket önerilerini seçilen yan ürün akışıyla ilişkilendir. Demo şirketlerini doğrulanmış alıcı gibi sunma. Bilinmeyen alım koşullarını açıkça belirt. Kullanıcının seçimi olmadan iletişim gönderme veya süreç durumunu değiştirme.
- Yapay zekâ ve diğer servis anahtarlarını sunucu tarafında tut. Anahtarları istemciye, günlüklere veya örnek verilere yazma.
- Değişiklikleri `npm run typecheck`, `npm run test` ve gerekiyorsa `npm run build` (veya tek seferde `npm run check`) ile doğrula.
- Tasarım ve UX referansları `docs/DESIGN.md` ve `docs/UX-CONTRACT.md` dosyalarındadır.

## Agent skills

### Issue tracker

GitHub Issues (`DerinKv1/Sustina-App`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` + `docs/adr/`). See `docs/agents/domain.md`.
