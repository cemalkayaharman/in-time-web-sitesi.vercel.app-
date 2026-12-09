import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SITE_CONTENT, isValidSiteContent, publicVehicleSummary } from '../api/_lib/site-content.js';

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
