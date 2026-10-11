/**
 * tests/marketing_homepage_and_release.test.js
 * Comprehensive test suite verifying the public marketing homepage release configuration,
 * module availability, dictionary integrity across EN/UZ/RU, and translation fallback.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { RELEASE_CONFIG, getReleaseMode, setReleaseMode } from '../src/utils/releaseConfig.js';
import { translateMarketing, MARKETING_DICTIONARIES, SUPPORTED_MARKETING_LANGS } from '../src/utils/marketingI18n.js';
import enMarketing from '../src/locales/marketing/en.js';
import uzMarketing from '../src/locales/marketing/uz.js';
import ruMarketing from '../src/locales/marketing/ru.js';

test('1. Release Configuration & Module Availability', () => {
  // Release default mode must be 'preview'
  assert.equal(RELEASE_CONFIG.defaultMode, 'preview', 'Default release mode must be preview');
  assert.equal(RELEASE_CONFIG.versionLabel, 'Cishya AI v.01', 'Release label must be Cishya AI v.01');
  assert.equal(RELEASE_CONFIG.umbrellaName, 'Cishya IELTS Prep', 'Umbrella name must be Cishya IELTS Prep');

  // Speaking module must be live in v.01
  const speaking = RELEASE_CONFIG.modules.speaking;
  assert.ok(speaking, 'Speaking module exists');
  assert.equal(speaking.status, 'available');
  assert.equal(speaking.isLive, true);
  assert.equal(speaking.versionBadge, 'Available in v.01');

  // Reading, Listening, and Writing must be coming soon
  const reading = RELEASE_CONFIG.modules.reading;
  assert.equal(reading.status, 'coming_soon');
  assert.equal(reading.isLive, false);
  assert.equal(reading.versionBadge, 'Coming soon');

  const listening = RELEASE_CONFIG.modules.listening;
  assert.equal(listening.status, 'coming_soon');
  assert.equal(listening.isLive, false);

  const writing = RELEASE_CONFIG.modules.writing;
  assert.equal(writing.status, 'coming_soon');
  assert.equal(writing.isLive, false);
});

test('2. Marketing Dictionary Integrity (EN, UZ, RU)', () => {
  const sections = ['brand', 'nav', 'hero', 'demo', 'journey', 'capabilities', 'vision', 'pricing', 'faq', 'previewModal', 'footer'];

  for (const lang of ['en', 'uz', 'ru']) {
    const dict = MARKETING_DICTIONARIES[lang];
    assert.ok(dict, `Dictionary for ${lang} must exist`);

    for (const section of sections) {
      assert.ok(dict[section], `Section "${section}" must exist in ${lang} dictionary`);
    }

    // Hero headline must be defined and truthful
    assert.ok(dict.hero.headline.length > 5, `Hero headline in ${lang} must be defined`);
    
    // FAQ must contain 8 structured items
    assert.equal(dict.faq.items.length, 8, `FAQ in ${lang} must have 8 items`);
    for (let i = 0; i < 8; i++) {
      assert.ok(dict.faq.items[i].q, `FAQ item ${i} question in ${lang} must exist`);
      assert.ok(dict.faq.items[i].a, `FAQ item ${i} answer in ${lang} must exist`);
    }

    // 5-stage demo must contain prompt, response, highlight, correction, next step
    assert.ok(dict.demo.question, `Demo question in ${lang} must exist`);
    assert.ok(dict.demo.candidateSpoken, `Demo candidate spoken text in ${lang} must exist`);
    assert.ok(dict.demo.correctedSpoken, `Demo corrected text in ${lang} must exist`);
    assert.ok(dict.demo.explanation, `Demo explanation in ${lang} must exist`);
    assert.ok(dict.demo.nextDrillName, `Demo next drill in ${lang} must exist`);
  }
});

test('3. Marketing Translation Engine: Interpolation & Fallbacks', () => {
  // Direct EN lookup
  const enHeadline = translateMarketing('hero.headline', 'en');
  assert.equal(enHeadline, 'Make your next answer better.');

  // Direct UZ lookup
  const uzHeadline = translateMarketing('hero.headline', 'uz');
  assert.equal(uzHeadline, 'Keyingi javobingiz yanada yaxshi bo‘lsin.');

  // Direct RU lookup
  const ruHeadline = translateMarketing('hero.headline', 'ru');
  assert.equal(ruHeadline, 'Сделайте следующий ответ лучше.');

  // Parameter interpolation
  const interpolated = translateMarketing('brand.name', 'en', { extra: 'test' });
  assert.equal(interpolated, 'Cishya IELTS Prep');

  // Fallback to English for non-existent key in another language
  const fallbackResult = translateMarketing('brand.name', 'unknown');
  assert.equal(fallbackResult, 'Cishya IELTS Prep');
});

test('4. Legal Disclaimer and Trademark Integrity', () => {
  for (const lang of ['en', 'uz', 'ru']) {
    const footerDisclaimer = MARKETING_DICTIONARIES[lang].footer.disclaimer;
    assert.ok(footerDisclaimer.includes('IELTS'), `Footer disclaimer in ${lang} must mention IELTS`);
    assert.ok(
      footerDisclaimer.includes('Cambridge') || footerDisclaimer.includes('Kembridj') || footerDisclaimer.includes('Кембридж'),
      `Footer disclaimer in ${lang} must mention Cambridge test owners`
    );
  }
});
