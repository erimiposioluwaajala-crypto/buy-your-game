import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBasketSummary,
  computeBusinessMetrics,
  ENQUIRY_REF_REGEX,
  filterGameCatalog,
  formatBasketSummaryText,
  generateReferenceNumber,
  isValidEmail,
  normalizeEmail,
  QUOTATION_REF_REGEX,
  validateContactInput,
  validateEnquiryInput,
  validateQuotationInput,
} from './validation';
import type { BasketItem, GameListing } from '../types/corporate';

const SAMPLE_GAMES: GameListing[] = [
  {
    id: 'g1',
    sku: 'PS5-ELD-02',
    title: 'Elden Ring',
    platform: 'PS5',
    genre: 'Action RPG',
    condition: 'Brand New Sealed',
    buyPrice: 54.99,
    sellCashOffer: 32.0,
    sellCreditOffer: 38.5,
    stockCount: 5,
    imageUrl: '',
  },
  {
    id: 'g2',
    sku: 'NSW-ZEL-04',
    title: 'The Legend of Zelda: Tears of the Kingdom',
    platform: 'Nintendo Switch',
    genre: 'Adventure',
    condition: 'Mint Pre-Owned',
    buyPrice: 46.99,
    sellCashOffer: 29.0,
    sellCreditOffer: 35.0,
    stockCount: 8,
    imageUrl: '',
  },
];

test('generateReferenceNumber creates valid ENQ and QUO reference codes', () => {
  const enqRef = generateReferenceNumber('ENQ', 2026);
  const quoRef = generateReferenceNumber('QUO', 2026);
  assert.match(enqRef, ENQUIRY_REF_REGEX);
  assert.match(quoRef, QUOTATION_REF_REGEX);
  assert.notEqual(enqRef, quoRef);
});

test('normalizeEmail trims and lowercases email addresses', () => {
  assert.equal(normalizeEmail('  Client@Enterprise.COM '), 'client@enterprise.com');
  assert.equal(isValidEmail('client@enterprise.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
});

test('validateEnquiryInput rejects missing required fields and passes valid payload', () => {
  const bad = validateEnquiryInput({
    fullName: 'A',
    email: 'not-an-email',
    phone: '12',
    country: '',
    subject: 'Hi',
    serviceRequired: '',
    message: 'Too short',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.email);
  assert.ok(bad.phone);
  assert.ok(bad.country);
  assert.ok(bad.subject);
  assert.ok(bad.serviceRequired);
  assert.ok(bad.message);

  const ok = validateEnquiryInput({
    fullName: 'Jane Reynolds',
    companyName: 'PlayerOne',
    email: 'jane@gamer.com',
    phone: '+44 20 7946 0192',
    country: 'United Kingdom',
    subject: 'Trade-in batch of 15 PS5 games',
    serviceRequired: 'Sell Games & Trade-In Cash Payouts',
    budget: '$250 – $1,000',
    message: 'I have 15 complete-in-box PS5 games to trade in for bank payout.',
  });
  assert.deepEqual(ok, {});
});

test('validateQuotationInput enforces required fields', () => {
  const bad = validateQuotationInput({
    customerName: '',
    email: 'bad',
    phone: '1',
    serviceRequired: '',
    quantity: '',
    budget: '',
    projectDescription: 'short',
  });
  assert.ok(bad.customerName);
  assert.ok(bad.email);
  assert.ok(bad.quantity);
  assert.ok(bad.projectDescription);

  const ok = validateQuotationInput({
    customerName: 'Marcus Holloway',
    email: 'marcus@collectors.com',
    phone: '+44 20 7946 0400',
    serviceRequired: 'Retro Cartridges & Collector Editions',
    quantity: '12 cartridges',
    budget: '$250 – $1,000',
    projectDescription: 'Collection of boxed SNES RPG cartridges for cash valuation.',
    additionalRequirements: 'Insured courier pickup requested.',
  });
  assert.deepEqual(ok, {});
});

test('validateContactInput validates contact form submissions', () => {
  const ok = validateContactInput({
    fullName: 'Arthur Pendelton',
    email: 'arthur@company.com',
    subject: 'Store trade-in hours',
    message: 'Are you open for walk-in console testing on Saturday?',
  });
  assert.deepEqual(ok, {});
});

test('computeBusinessMetrics calculates totals and response rate accurately', () => {
  const metrics = computeBusinessMetrics(
    [
      { status: 'New' },
      { status: 'Under Review' },
      { status: 'Responded' },
      { status: 'Completed' },
    ],
    [{ status: 'New' }, { status: 'Quoted' }],
    12,
    4
  );
  assert.equal(metrics.totalEnquiries, 4);
  assert.equal(metrics.openEnquiries, 2);
  assert.equal(metrics.completedEnquiries, 1);
  assert.equal(metrics.responseRate, 50);
  assert.equal(metrics.pendingQuotations, 1);
  assert.equal(metrics.customersCount, 12);
  assert.equal(metrics.servicesCount, 4);
});

test('filterGameCatalog filters by platform and search text', () => {
  assert.equal(filterGameCatalog(SAMPLE_GAMES, { platform: 'PS5' }).length, 1);
  assert.equal(filterGameCatalog(SAMPLE_GAMES, { search: 'zelda' }).length, 1);
  assert.equal(filterGameCatalog(SAMPLE_GAMES, { platform: 'All', search: 'SKU' }).length, 0);
  assert.equal(filterGameCatalog(SAMPLE_GAMES, { platform: 'All', search: 'PS5-ELD' }).length, 1);
});

test('calculateBasketSummary computes buy subtotals, cash payouts, and credit bonus accurately', () => {
  const basket: BasketItem[] = [
    { game: SAMPLE_GAMES[0], mode: 'buy', quantity: 2 },
    { game: SAMPLE_GAMES[1], mode: 'sell', quantity: 1 },
  ];
  const summary = calculateBasketSummary(basket);
  assert.equal(summary.buyCount, 2);
  assert.equal(summary.buyTotal, 109.98);
  assert.equal(summary.sellCount, 1);
  assert.equal(summary.sellCashTotal, 29);
  assert.equal(summary.sellCreditTotal, 35);
  assert.equal(summary.netCashBalance, 80.98);

  const text = formatBasketSummaryText(basket);
  assert.match(text, /\[BUY\] 2x Elden Ring/);
  assert.match(text, /\[SELL\/TRADE-IN\] 1x The Legend of Zelda/);
});
