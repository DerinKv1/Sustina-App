export const COMPANY_LIMIT = 5;

export type CompanyCandidate = {
  id: string;
  name: string;
  location: string;
  region?: string;
  materials: string[];
  reason: string;
  sourceUrl: string;
  contactUrl: string;
};

export const COMPANY_CATALOG: CompanyCandidate[] = [
  {
    id: 'ecohub',
    name: 'Ecohub',
    location: 'Türkiye · Tesis konumu teyit edilecek',
    materials: ['Meyve posası'],
    reason: 'Meyve kaynaklı yan ürünlerden pektin, selüloz ve fonksiyonel lif geliştirdiğini açıklıyor.',
    sourceUrl: 'https://ecohub.com.tr/hakkimizda-2/',
    contactUrl: 'https://ecohub.com.tr/contact/',
  },
  {
    id: 'mey-biyogaz',
    name: 'Mey Biyogaz (Göknur Gıda)',
    location: 'Niğde',
    region: 'Niğde',
    materials: ['Meyve posası'],
    reason: 'Göknur’un raporuna göre grup içindeki meyve atıklarını biyogaz üretiminde değerlendiriyor. Dış tedarik görüşmede sorulmalı.',
    sourceUrl: 'https://goknur.com.tr/public/images/Faaliyet%20Raporu___01-01-2025-30-09-2025.pdf',
    contactUrl: 'https://www.goknur.com.tr/sayfa/iletisim',
  },
  {
    id: 'telve-dem',
    name: 'TelveDem',
    location: 'Nilüfer, Bursa',
    region: 'Bursa',
    materials: ['Kahve telvesi'],
    reason: 'Kahve telvesinden yeniden kullanılabilir ürünler geliştirdiğini açıklıyor.',
    sourceUrl: 'https://www.telvedem.com/hakkimizda/',
    contactUrl: 'https://www.telvedem.com/iletisim/',
  },
  {
    id: 'wastespresso',
    name: 'Wastespresso',
    location: 'İstanbul',
    region: 'İstanbul',
    materials: ['Kahve telvesi'],
    reason: 'İşletmelerden kullanılmış kahve posası toplayıp biyomalzemeye dönüştürme hizmeti sunuyor.',
    sourceUrl: 'https://www.wastespresso.com/tr/cekirdektenyesile',
    contactUrl: 'https://www.wastespresso.com/tr/bizeulas',
  },
  {
    id: 'ecorec',
    name: 'ECOREC',
    location: 'Selçuk, İzmir',
    region: 'İzmir',
    materials: ['Meyve posası', 'Sebze artığı'],
    reason: 'Gıda üretiminden gelen organik ve bitkisel artıkları kompost üretiminde işlediğini açıklıyor.',
    sourceUrl: 'https://www.ecorec.com.tr/hakk%C4%B1m%C4%B1zda',
    contactUrl: 'https://www.ecorec.com.tr/',
  },
  {
    id: 'aydinlar',
    name: 'Aydınlar Madencilik',
    location: 'Kemalpaşa, İzmir',
    region: 'İzmir',
    materials: ['Meyve posası', 'Sebze artığı'],
    reason: 'Meyve ve sebze işlemeden kaynaklanan endüstriyel organik atıkları kompost girdileri arasında listeliyor.',
    sourceUrl: 'https://www.aydinlarmadencilik.com.tr/urun/atik-yonetimi/',
    contactUrl: 'https://www.aydinlarmadencilik.com.tr/iletisim/',
  },
];

export function catalogCandidates(material: string, region: string) {
  return COMPANY_CATALOG.filter((company) => company.materials.includes(material))
    .sort((a, b) => Number(b.region === region) - Number(a.region === region));
}

export function validCompanyIds(values: unknown, candidates: CompanyCandidate[]) {
  if (!Array.isArray(values)) return [];
  const allowed = new Set(candidates.map(({ id }) => id));
  return [...new Set(values.filter((id): id is string => typeof id === 'string' && allowed.has(id)))].slice(0, COMPANY_LIMIT);
}
