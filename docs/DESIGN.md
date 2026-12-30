---
version: alpha
name: Sustina MVP
description: "Tesis yöneticileri için kayıp analizi ve yan ürün takibi."
colors:
  brand: "#007A63"
  brand-hover: "#00614F"
  brand-selected: "#DDF8EF"
  brand-ink: "#005A48"
  success: "#047857"
  background: "#F3F7F9"
  surface: "#FFFFFF"
  foreground: "#142733"
  secondary: "#475569"
  border: "#E2E8F0"
  chart-overproduction: "#007A63"
  chart-spoilage: "#2563EB"
  chart-process: "#7C3AED"
  chart-handling: "#B45309"
  chart-rejection: "#BE185D"
  chart-cumulative: "#334155"
  danger: "#B42318"
  warning: "#A16207"
typography:
  sans:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
rounded:
  DEFAULT: "0.75rem"
  lg: "1rem"
spacing:
  section-gap: "1.25rem"
  page-max: "80rem"
components:
  button: {}
  card: {}
  chart: {}
  select: {}
  table: {}
---

# Sustina MVP Design System

## Overview

Sustina'nın operasyon paneli, vardiya başında gözden geçirilen bir tesis takip defteri gibi çalışır. Önce kapsam ve ölçüm görünür. Yönetici, toplam değerden hangi kaybın öncelikli olduğuna ve kategori ayrıntısına geçebilir. Arayüz Türkçe. Tarih, sayı, para ve birimler `tr-TR` biçiminde sunulur. Örnek veri kullanılan ekranlar verinin demo olduğunu belirtir.

Bugün ekranı filtre şeridi, bilgi kartları ve operasyon dili için örnek oluşturur. Kayıp Kaynakları aynı ürün kabuğunda tesis, ürün grubu ve dönemi seçtirir. Ölçüm durumunu gösteren metin, değer ve grafik aynı filtre kapsamını yansıtır.

Renk, yazı tipi ve hareketin çalışma zamanı kaynağı `src/index.css` dosyasıdır. Bu belge uygulanmış değerleri ve kullanım kararlarını kaydeder. Tailwind v4 sınıfları bileşen geometrisini, `@theme inline` ise ortak grafik renklerinin yardımcı sınıflara eşlenmesini sağlar. Bklit bileşenleri aynı CSS değişkenlerini kullanır.

## Colors

Canlı Zümrüt paletinde beyaz kartlar, açık mavi-gri zemin üzerinde ince sınırla ayrılır. Metin hiyerarşisi koyu başlık, normal içerik ve ikincil açıklamadan oluşur. Zümrüt tonları ana eylem ve seçili durumlara ayrılır. Homebook serileri sayfa, filtre ve sıralama değişse de kategori kimliğine bağlı kalır.

| Kategori veya rol | Çalışma zamanı |
| --- | --- |
| Aşırı Üretim | `--chart-1` |
| Fire / Bozulma | `--chart-2` |
| Proses Kaybı | `--chart-3` |
| Elleçleme / Depolama | `--chart-4` |
| Kalite Reddi | `--chart-5` |
| Grafik yüzeyi, ana metin, etiket ve ızgara | `--chart-background`, `--chart-foreground`, `--chart-label`, `--chart-grid` |
| Kümülatif çizgi | `--chart-cumulative` |
| Kritik eşik ve uyarı | `--chart-negative`, `--chart-warning` |

Başarı, uyarı ve kritik durumun renkleri ayrı değişkenlere bağlıdır. Trend çizgilerinde kategori adlarına eşleşen kesik çizgi desenleri eşlik eder. Grafik işaretlerinin yanında kategori adı, eşik değeri veya durum metni bulunur. Yön değişimleri sözcük ve işaretle de anlatılır. Mevcut tema açık yüzeylidir.

## Typography

Plus Jakarta Sans ve sistem yedekleri Türkçe metni taşır. Sayfa başlığı kalın, kart başlığı kısa ve ölçüm değeri kart içindeki en güçlü öğedir. Tablo ve KPI sayılarını hizalamak için `tabular-nums` kullanılır. Ton, yüzde, yüzde puan ve para birimi değerle birlikte okunur.

## Layout

Paneller, mevcut `max-w-7xl` içerik genişliği ve `space-y-5` ritmini izler. Bugün ekranındaki `p-4 sm:p-8` dar ve geniş görünüm için referanstır. Filtreler dar ekranda sarar. Grafikler, kartın içinde kendi genişliğine göre yeniden ölçülür. Lejant satır kırabilir. Dar görünümde tablo kendi yatay kaydırma alanını kullanır. Sayfa, doğal dikey akışta kalır.

Kayıp Kaynakları okuma sırası kapsam, dört KPI, analiz, kategori ayrıntısıdır. Trend beş seriyle okunabilmesi için geniş çizim alanı ve seyrek tarih etiketleri kullanır. Mobilde 390 px genişlikte filtre, başlık ve değerler kırpılmadan okunur.

## Elevation & Depth

`sustina-panel` ile verilen hafif gölge, beyaz yüzeyi uygulama kabuğundan ayırır. İnce sınır, kartın başlangıç ve bitişini tanımlar. Grafik alanında tek yardımcı katman yeterlidir. Çizgilerin arkasındaki yatay ızgara sayısal okuma içindir. Ölçüm, grafik açıklaması açıldığında yer değiştirmez.

## Shapes

Tailwind `rounded-xl` kontrol, `rounded-2xl` panel için yerleşik radius ailesidir. Yuvarlak nokta ve kısa çubuklar, lejant ve ölçüm işaretleri olarak kullanılır. Ana kontroller görünür odak halkasıyla seçilir.

## Components

### Controls and data states

Tesis, ürün grubu ve dönem filtreleri mevcut `AppContext` kapsamını kullanır. Seçim için native `select` korunur ve açılır menü sistem davranışını izler. Günlük ve Haftalık düğmeleri görünür seçimi ve erişilebilir basılı durumu taşır. Filtre değişikliği aynı ekrandaki KPI, dağılım, Pareto, trend ve tabloyu birlikte günceller.

Ölçülmüş sıfır, eksik ölçüm ve önceki dönem yokluğu farklı durumlardır. Karşılaştırma yoksa neden açıklanır. Boş sonuçlar filtreleri kullanılabilir tutar. Tarih aralığı ve demo niteliği ölçüme yakın görünür. Dashboard'un yerel veri akışı anlık olduğu için yükleme durumu, ancak gerçekten bekleyen bir kaynak varsa gösterilir.

### Navigation and data display

Uygulama gezinmesinde `Sidebar` ve `TopBar` ortak sahiplerdir. Kategori ayrıntısı, belirli sayıda kategori içeren semantik bir tablodur. Başlık, tonaj, pay, maliyet, trend ve kök neden fare olmadan okunabilir. Mini grafik trend metnine eşlik eder.

Pareto'da çubuklar azalan tonajı, çizgi toplam içindeki kümülatif payı gösterir. Kesik çizgiyle işaretlenen yüzde 80 eşiğini ilk geçen kategori metinle belirtilir. Trendde tek tarih açıklaması aynı kovadaki beş ölçümü sunar. Günlük ve haftalık kovalar aynı dönemin kayıtlarını toplar.

Toplam Kayıp tonaj, Kayıp Oranı payda ve yüzde puan değişimi, En Büyük Kayıp Kaynağı kategori ve pay, En Hızlı Artan Kayıp ise kategori ve dönem farkıyla sunulur. İlk iki kartta yeterli geçmiş varsa mini grafik gösterilir. Dönem verisi mevcutsa ayrıntı satırları küçük çizgi grafikle desteklenir. Grafik açıklaması, KPI ve tablodaki temel bilgiyi tamamlar.

### Iconography and motion

Lucide çizgi ikonları sayfalar arasında görsel birlik sağlar. İkon tek başına eylemse erişilebilir adı Türkçe verilir. Durum ikonuna gerektiğinde görünür etiket eşlik eder.

`src/components/common/Reveal.tsx` ile `src/index.css`, kart ve satır girişinin ortak sahipleridir. Uygulamanın mevcut sırası 420 ms kart ve satır girişi ile 28 ms sıra farkıdır. Grafik kendi giriş animasyonunu kullanabilir. Grafik işaretlerini aynı anda birden fazla animasyon yönetmez. Kullanıcı hareketi azaltmayı seçtiğinde değer ve çizimler tam görünür, geçiş hareketi kapanır.

## Do's and Don'ts

- Kategorileri kimliğe göre renklendir. Sayı ve eşik anlamını metinle taşı.
- Kart ve tabloda görünür değerleri klavye ve dokunma kullanımında erişilebilir tut.
- Filtre ve granülerlik değişiminde grafiğin dış alanını sabit tut. Değerleri ve etiketleri yeni kapsama göre güncelle.
- Operasyon ekranında dekoratif 3B çubuk, üst üste grafik dokusu ve tekrarlanan giriş animasyonu kullanma.
