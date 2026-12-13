const { ACTIVITY_SCORES, MAX_INTENT_SCORE } = require('../utils/constants');

const classifyIntent = (score = 0) => {
  const numericScore = Number(score) || 0;
  if (numericScore >= 70) {
    return 'High';
  }
  if (numericScore >= 40) {
    return 'Medium';
  }
  return 'Low';
};

const getScoreForEvent = (eventType) => {
  if (!Object.prototype.hasOwnProperty.call(ACTIVITY_SCORES, eventType)) {
    return null;
  }
  return ACTIVITY_SCORES[eventType];
};

const normalizeScore = (score = 0) => {
  const numeric = Number(score) || 0;
  return Math.max(0, Math.min(MAX_INTENT_SCORE, numeric));
};

const calculateUpdatedIntent = (currentScore, eventType) => {
  const eventScore = getScoreForEvent(eventType);
  if (eventScore === null) {
    return null;
  }

  const nextScore = normalizeScore((Number(currentScore) || 0) + eventScore);
  const nextLevel = classifyIntent(nextScore);

  return {
    eventScore,
    nextScore,
    nextLevel,
  };
};

module.exports = {
  classifyIntent,
  getScoreForEvent,
  normalizeScore,
  calculateUpdatedIntent,
};
