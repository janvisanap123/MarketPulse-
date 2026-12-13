const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyIntent,
  getScoreForEvent,
  normalizeScore,
  calculateUpdatedIntent,
} = require('../services/intentScoringService');

test('Intent Scoring: classifies boundaries accurately (0-39 Low, 40-69 Medium, 70-100 High)', () => {
  assert.equal(classifyIntent(0), 'Low');
  assert.equal(classifyIntent(39), 'Low');
  assert.equal(classifyIntent(40), 'Medium');
  assert.equal(classifyIntent(69), 'Medium');
  assert.equal(classifyIntent(70), 'High');
  assert.equal(classifyIntent(100), 'High');
});

test('Intent Scoring: returns exact weights for supported website events', () => {
  assert.equal(getScoreForEvent('homepage_visit'), 5);
  assert.equal(getScoreForEvent('product_page_visit'), 10);
  assert.equal(getScoreForEvent('pricing_page_visit'), 20);
  assert.equal(getScoreForEvent('brochure_download'), 15);
  assert.equal(getScoreForEvent('contact_form_submission'), 30);
  assert.equal(getScoreForEvent('repeated_visit'), 10);
  assert.equal(getScoreForEvent('unknown_event'), null);
});

test('Intent Scoring: normalizes score to [0, 100] and prevents overflow', () => {
  assert.equal(normalizeScore(-15), 0);
  assert.equal(normalizeScore(55), 55);
  assert.equal(normalizeScore(145), 100);

  const capped = calculateUpdatedIntent(85, 'contact_form_submission');
  assert.deepEqual(capped, {
    eventScore: 30,
    nextScore: 100,
    nextLevel: 'High',
  });
});
