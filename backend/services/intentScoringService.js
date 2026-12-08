const Company = require('../models/Company');
const Activity = require('../models/Activity');
const {
  ACTIVITY_POINTS,
  ALL_ACTIVITY_TYPES,
  INTENT_CLASSIFICATIONS,
} = require('../utils/constants');

const getPointsForEvent = (eventType) => ACTIVITY_POINTS[eventType] || 0;

const getIntentClassification = (score) => {
  const numericScore = Number(score) || 0;
  if (numericScore >= 70) return INTENT_CLASSIFICATIONS.HIGH;
  if (numericScore >= 40) return INTENT_CLASSIFICATIONS.MEDIUM;
  return INTENT_CLASSIFICATIONS.LOW;
};

const calculateScoreBreakdown = (activities = []) => {
  const breakdownMap = {};
  for (const eventType of ALL_ACTIVITY_TYPES) {
    breakdownMap[eventType] = {
      eventType,
      pointsPerEvent: getPointsForEvent(eventType),
      count: 0,
      totalPoints: 0,
    };
  }

  let rawScore = 0;
  let lastActivityAt = null;

  for (const activity of activities) {
    const points =
      typeof activity.pointsAwarded === 'number' && activity.pointsAwarded >= 0
        ? activity.pointsAwarded
        : getPointsForEvent(activity.eventType);

    if (breakdownMap[activity.eventType]) {
      breakdownMap[activity.eventType].count += 1;
      breakdownMap[activity.eventType].totalPoints += points;
    }

    rawScore += points;

    const activityDate = activity.timestamp ? new Date(activity.timestamp) : null;
    if (activityDate && !Number.isNaN(activityDate.getTime())) {
      if (!lastActivityAt || activityDate > lastActivityAt) {
        lastActivityAt = activityDate;
      }
    }
  }

  const intentScore = Math.min(100, rawScore);
  const intentClassification = getIntentClassification(intentScore);

  return {
    rawScore,
    intentScore,
    intentClassification,
    isCapped: rawScore > 100,
    lastActivityAt,
    breakdown: ALL_ACTIVITY_TYPES.map((type) => breakdownMap[type]),
  };
};

/**
 * Recomputes a company's buying intent score on the backend from all stored activities
 * and persists the normalized 0-100 score and classification on the Company document.
 */
const recalculateCompanyIntent = async (companyId) => {
  if (!companyId) return null;

  const activities = await Activity.find({ companyId })
    .select('eventType pointsAwarded timestamp')
    .lean();

  const summary = calculateScoreBreakdown(activities);

  await Company.findByIdAndUpdate(companyId, {
    intentScore: summary.intentScore,
    intentClassification: summary.intentClassification,
    ...(summary.lastActivityAt ? { lastActivityAt: summary.lastActivityAt } : {}),
  });

  return summary;
};

module.exports = {
  getPointsForEvent,
  getIntentClassification,
  calculateScoreBreakdown,
  recalculateCompanyIntent,
};
