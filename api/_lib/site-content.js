import { ensureSchema, sql } from './server.js';

export const DEFAULT_SITE_CONTENT = {
  brand: {
    name: 'In Time Rent A Car',
    signature: 'Cemal KAYAHARMAN',
    endorsement: 'Kayaharman Otomotiv & Emlak güvencesi ile',
    logo: '/in-time-rent-a-car-icon.png',
    phone: '0506 093 33 09',
    whatsapp: '0506 093 33 09',
    address: 'Çayır Mah. Terminal Cad. Lale 1 Sok. No:8/b, Gülşehir / Nevşehir',
    facebookLabel: 'In Time Rent A Car',
    facebookUrl: 'https://www.facebook.com/search/top?q=In%20Time%20Rent%20A%20Car',
    instagramHandle: 'kayaharman.otomotiv.emlak',
    instagramUrl: 'https://www.instagram.com/kayaharman.otomotiv.emlak/'
  },
  deliveryLocations: [
    'Nevşehir Kapadokya Havalimanı',
    'Gülşehir Otogar / Merkez Ofis',
    'Nevşehir Merkez',
    'Ürgüp',
    'Göreme',
    'Avanos',
    'Uçhisar',
    'Kayseri Havalimanı'
  ],
  pages: {
    home: {
      title: 'Kapadokya ve Gülşehir’de Araç Kiralama',
      intro: 'Kapadokya seyahatiniz ve Nevşehir çevresindeki yolculuklarınız için araç seçeneklerini inceleyin, teslimat noktanızı seçerek müsaitlik sorun.',
      sectionTitle: 'Rotanız nereden başlarsa başlasın',
      body: 'In Time Rent A Car, Gülşehir merkezli araç kiralama hizmeti sunar. Nevşehir Kapadokya Havalimanı, Gülşehir, Nevşehir merkez ve çevre ilçelerde teslimat talebinizi iletebilirsiniz.',
      seoTitle: 'Kapadokya Araç Kiralama | In Time Rent A Car',
      seoDescription: 'Gülşehir, Nevşehir ve Kapadokya’da araç kiralama. Havalimanı ve bölge teslimat noktalarını inceleyin, müsaitlik için In Time Rent A Car ile iletişime geçin.',
      keywords: 'Kapadokya araç kiralama, Gülşehir araç kiralama, Nevşehir rent a car, havalimanı araç kiralama'
    },
    fleet: {
      title: 'Ekonomik Araç Filomuz',
      intro: 'Kapadokya ve Nevşehir yolculuklarınıza uygun araç seçeneklerini inceleyin.',
      sectionTitle: 'Filo seçenekleri',
      body: 'Araçların güncel müsaitliği, teslimat seçenekleri ve fiyat bilgisi için doğrudan bizimle iletişime geçin. Rezervasyon, araç ve tarih uygunluğu teyit edildikten sonra kesinleşir.',
      seoTitle: 'Ekonomik Araç Filosu | Kapadokya Rent A Car',
      seoDescription: 'In Time Rent A Car araç filosunu inceleyin. Nevşehir ve Kapadokya’da araç müsaitliği ve kiralama bilgisi için bize ulaşın.',
      keywords: 'ekonomik araç kiralama, Kapadokya kiralık araç, Nevşehir araç filosu, Gülşehir rent a car'
    },
    coverage: {
      title: 'Kasko ve Güvence Bilgileri',
      intro: 'Araç ve kiralama koşullarına göre geçerli güvence seçeneklerini rezervasyon öncesinde birlikte netleştirelim.',
      sectionTitle: 'Koşulları rezervasyondan önce teyit edin',
      body: 'Güvence kapsamı araç, tarih ve sözleşme koşullarına göre değişebilir. Kapsam, muafiyet ve istisnalar araç tesliminden önce sözleşmede açıklanır. Kesin bilgi için kiralamak istediğiniz araç ve tarih ile bize ulaşın.',
      seoTitle: 'Araç Kiralama Kasko ve Güvence | In Time Rent A Car',
      seoDescription: 'Araç kiralama öncesinde kasko, güvence kapsamı, muafiyet ve sözleşme koşulları hakkında In Time Rent A Car’dan bilgi alın.',
      keywords: 'araç kiralama kasko, araç kiralama güvencesi, Kapadokya rent a car güvence'
    },
    business: {
      title: 'İşletmemiz',
      intro: 'In Time Rent A Car, Kayaharman Otomotiv & Emlak güvencesi ile Gülşehir / Nevşehir’de hizmet verir.',
      sectionTitle: 'Gülşehir’den yola',
      body: 'Araç seçenekleri, teslimat noktaları ve kiralama koşulları hakkında bilgi almak için bizi arayabilir veya WhatsApp üzerinden yazabilirsiniz. Her rezervasyon araç ve tarih müsaitliği teyit edildikten sonra kesinleşir.',
      seoTitle: 'In Time Rent A Car Hakkında | Gülşehir Nevşehir',
      seoDescription: 'In Time Rent A Car ve Kayaharman Otomotiv & Emlak hakkında bilgi alın. Gülşehir, Nevşehir ve Kapadokya çevresinde araç kiralama.',
      keywords: 'In Time Rent A Car, Kayaharman Otomotiv, Gülşehir araç kiralama işletmesi'
    },
    location: {
      title: 'İşletmemiz ve Konumumuz',
      intro: 'Merkez ofisimiz Gülşehir, Nevşehir’dedir. Harita üzerinden yol tarifi alın veya size uygun teslimat noktasını sorun.',
      sectionTitle: 'Size uygun noktayı seçin',
      body: 'Nevşehir Kapadokya Havalimanı, Gülşehir otogar / merkez ofis, Nevşehir merkez, Ürgüp, Göreme, Avanos, Uçhisar ve Kayseri Havalimanı için teslimat talebinizi iletebilirsiniz. Teslimat uygunluğu rezervasyon sırasında teyit edilir.',
      seoTitle: 'Gülşehir Araç Kiralama Konumu | In Time Rent A Car',
      seoDescription: 'In Time Rent A Car Gülşehir merkez ofis adresi ve Nevşehir, Kapadokya, Kayseri Havalimanı teslimat noktaları.',
      keywords: 'Gülşehir rent a car konum, Nevşehir araç kiralama adres, Kapadokya havalimanı araç kiralama'
    },
    contact: {
      title: 'İletişim',
      intro: 'Araç, tarih, müsaitlik ve teslimat seçenekleri için bize ulaşın.',
      sectionTitle: 'Planınızı birlikte netleştirelim.',
      body: 'WhatsApp ve telefon hattımızdan bilgi alabilir, sosyal medya hesaplarımızdan bizi takip edebilirsiniz. Lütfen rezervasyon öncesi araç ve tarih müsaitliğini teyit edin.',
      seoTitle: 'İletişim ve Rezervasyon | In Time Rent A Car',
      seoDescription: 'In Time Rent A Car telefon, WhatsApp, Facebook, Instagram ve Gülşehir merkez ofis iletişim bilgileri.',
      keywords: 'In Time Rent A Car iletişim, araç kiralama rezervasyon telefonu, Gülşehir rent a car'
    }
  }
};

const PAGE_KEYS = ['home', 'fleet', 'coverage', 'business', 'location', 'contact'];
const BRAND_KEYS = [
  'name', 'signature', 'endorsement', 'logo', 'phone', 'whatsapp', 'address',
  'facebookLabel', 'facebookUrl', 'instagramHandle', 'instagramUrl'
];
const PAGE_FIELD_KEYS = ['title', 'intro', 'sectionTitle', 'body', 'seoTitle', 'seoDescription', 'keywords'];

export function isValidSiteContent(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!value.brand || typeof value.brand !== 'object' || Array.isArray(value.brand)) return false;
  if (BRAND_KEYS.some(key => typeof value.brand[key] !== 'string' || value.brand[key].length > 500)) return false;
  if (!Array.isArray(value.deliveryLocations) || value.deliveryLocations.length > 50 ||
      value.deliveryLocations.some(location => typeof location !== 'string' || location.length > 200)) return false;
  if (!value.pages || typeof value.pages !== 'object' || Array.isArray(value.pages)) return false;
  return PAGE_KEYS.every(pageKey => {
    const page = value.pages[pageKey];
    return page && typeof page === 'object' && !Array.isArray(page) &&
      PAGE_FIELD_KEYS.every(key => typeof page[key] === 'string' && page[key].length <= 5000);
  });
}

export function publicVehicleSummary(vehicle) {
  return {
    brand: String(vehicle.brand || ''),
    model: String(vehicle.model || ''),
    year: Number(vehicle.year) || null,
    fuel: String(vehicle.fuel || ''),
    transmission: String(vehicle.transmission || '')
  };
}

export async function ensureSiteContentSchema() {
  await ensureSchema();
  await sql()`CREATE TABLE IF NOT EXISTS site_content (id INTEGER PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
}

export async function readSiteContent() {
  await ensureSiteContentSchema();
  const rows = await sql()`SELECT data, updated_at FROM site_content WHERE id = 1`;
  if (rows.length) return { data: rows[0].data, updatedAt: rows[0].updated_at };
  await sql()`
    INSERT INTO site_content (id, data)
    VALUES (1, ${JSON.stringify(DEFAULT_SITE_CONTENT)}::jsonb)
    ON CONFLICT (id) DO NOTHING
  `;
  const seededRows = await sql()`SELECT data, updated_at FROM site_content WHERE id = 1`;
  return { data: seededRows[0].data, updatedAt: seededRows[0].updated_at };
}
