import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_CONTENT, isValidSiteContent, normalizeSiteContent, publicVehicleSummary } from '../api/_lib/site-content.js';

test('default public site content is valid', () => {
  assert.equal(isValidSiteContent(DEFAULT_SITE_CONTENT), true);
});

test('site content requires every page and bounds its fields', () => {
  const missingPage = structuredClone(DEFAULT_SITE_CONTENT);
  delete missingPage.pages.contact;
  assert.equal(isValidSiteContent(missingPage), false);

  const oversizedCopy = structuredClone(DEFAULT_SITE_CONTENT);
  oversizedCopy.pages.home.body = 'x'.repeat(5001);
  assert.equal(isValidSiteContent(oversizedCopy), false);
});

test('legacy saved content receives current theme and page visual defaults', () => {
  const legacy = structuredClone(DEFAULT_SITE_CONTENT);
  delete legacy.theme;
  delete legacy.visuals;
  legacy.pages.business.title = 'İşletmemiz';
  legacy.pages.business.body = 'Araç seçenekleri, teslimat noktaları ve kiralama koşulları hakkında bilgi almak için bizi arayabilir veya WhatsApp üzerinden yazabilirsiniz. Her rezervasyon araç ve tarih müsaitliği teyit edildikten sonra kesinleşir.';
  legacy.pages.location.title = 'İşletmemiz ve Konumumuz';
  const normalized = normalizeSiteContent(legacy);
  assert.equal(normalized.pages.business.title, 'Hakkımızda');
  assert.notEqual(normalized.pages.business.body, legacy.pages.business.body);
  assert.equal(normalized.pages.location.title, 'Konum ve Teslimat Noktaları');
  assert.equal(normalized.theme.accentColor, DEFAULT_SITE_CONTENT.theme.accentColor);
  assert.equal(normalized.visuals.pages.home.secondaryImage, '');
});

test('site content rejects invalid theme colors and unsafe image types', () => {
  const invalidColor = structuredClone(DEFAULT_SITE_CONTENT);
  invalidColor.theme.accentColor = 'red';
  assert.equal(isValidSiteContent(invalidColor), false);

  const invalidImage = structuredClone(DEFAULT_SITE_CONTENT);
  invalidImage.visuals.pages.home.image = 'data:image/svg+xml;base64,PHN2Zz4=';
  assert.equal(isValidSiteContent(invalidImage), false);
});

test('public vehicle summaries omit private management fields', () => {
  const summary = publicVehicleSummary({
    id: 'vehicle-1',
    brand: 'Renault',
    model: 'Clio',
    year: 2016,
    plate: '50 ABC 123',
    dailyPrice: 2000,
    notes: 'Internal note',
    status: 'available'
  });
  assert.deepEqual(summary, {
    brand: 'Renault',
    model: 'Clio',
    year: 2016,
    fuel: '',
    transmission: ''
  });
});
