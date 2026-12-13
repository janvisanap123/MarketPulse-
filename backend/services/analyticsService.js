const mongoose = require('mongoose');
const Company = require('../models/Company');
const Contact = require('../models/Contact');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const Campaign = require('../models/Campaign');
const Task = require('../models/Task');
const { INTENT_LEVELS, LEAD_STAGES, ROLES } = require('../utils/constants');

const getDashboardAnalytics = async (currentUser) => {
  const isSalesRep = currentUser.role === ROLES.SALES_REP;
  const userObjectId = new mongoose.Types.ObjectId(String(currentUser._id));

  const companyMatch = { status: { $ne: 'archived' } };
  if (isSalesRep) {
    companyMatch.assignedTo = userObjectId;
  }

  const scopedCompanies = await Company.find(companyMatch).select('_id');
  const scopedCompanyIds = scopedCompanies.map((c) => c._id);

  const leadMatch = isSalesRep ? { assignedTo: userObjectId } : {};
  const activityMatch = isSalesRep ? { company: { $in: scopedCompanyIds } } : {};
  const contactMatch = isSalesRep ? { company: { $in: scopedCompanyIds } } : {};
  const taskMatch = isSalesRep ? { assignedTo: userObjectId } : {};

  const [
    totalCompanies,
    highIntentAccounts,
    totalContacts,
    totalLeads,
    activeCampaigns,
    openTasksCount,
    pipelineAgg,
    intentAgg,
    leadsByStageAgg,
    activityTrendAgg,
    industryAgg,
    campaignPerfAgg,
    repPerfAgg,
  ] = await Promise.all([
    Company.countDocuments(companyMatch),
    Company.countDocuments({ ...companyMatch, intentLevel: 'High' }),
    Contact.countDocuments(contactMatch),
    Lead.countDocuments(leadMatch),
    Campaign.countDocuments({ status: 'Active' }),
    Task.countDocuments({ ...taskMatch, status: { $ne: 'Completed' } }),
    Lead.aggregate([
      { $match: leadMatch },
      {
        $group: {
          _id: null,
          convertedCount: {
            $sum: { $cond: [{ $eq: ['$stage', 'Converted'] }, 1, 0] },
          },
          activePipelineValue: {
            $sum: {
              $cond: [{ $not: [{ $in: ['$stage', ['Lost']] }] }, '$estimatedValue', 0],
            },
          },
          convertedRevenue: {
            $sum: {
              $cond: [{ $eq: ['$stage', 'Converted'] }, '$estimatedValue', 0],
            },
          },
        },
      },
    ]),
    Company.aggregate([
      { $match: companyMatch },
      {
        $group: {
          _id: '$intentLevel',
          count: { $sum: 1 },
          averageScore: { $avg: '$intentScore' },
        },
      },
    ]),
    Lead.aggregate([
      { $match: leadMatch },
      {
        $group: {
          _id: '$stage',
          count: { $sum: 1 },
          value: { $sum: '$estimatedValue' },
        },
      },
    ]),
    Activity.aggregate([
      { $match: activityMatch },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          events: { $sum: 1 },
          scorePoints: { $sum: '$scoreAwarded' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    Company.aggregate([
      { $match: companyMatch },
      {
        $group: {
          _id: '$industry',
          companies: { $sum: 1 },
          avgIntentScore: { $avg: '$intentScore' },
          totalRevenue: { $sum: '$annualRevenue' },
        },
      },
      { $sort: { companies: -1 } },
      { $limit: 8 },
    ]),
    Campaign.aggregate([
      {
        $lookup: {
          from: 'campaignaccounts',
          localField: '_id',
          foreignField: 'campaign',
          as: 'accounts',
        },
      },
      {
        $project: {
          name: 1,
          status: 1,
          targeted: {
            $size: {
              $filter: {
                input: '$accounts',
                as: 'acc',
                cond: { $eq: ['$$acc.engagementStatus', 'targeted'] },
              },
            },
          },
          engaged: {
            $size: {
              $filter: {
                input: '$accounts',
                as: 'acc',
                cond: { $eq: ['$$acc.engagementStatus', 'engaged'] },
              },
            },
          },
          converted: {
            $size: {
              $filter: {
                input: '$accounts',
                as: 'acc',
                cond: { $eq: ['$$acc.engagementStatus', 'converted'] },
              },
            },
          },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 6 },
    ]),
    Lead.aggregate([
      { $match: { ...leadMatch, assignedTo: { $ne: null } } },
      {
        $group: {
          _id: '$assignedTo',
          totalLeads: { $sum: 1 },
          convertedLeads: {
            $sum: { $cond: [{ $eq: ['$stage', 'Converted'] }, 1, 0] },
          },
          pipelineValue: { $sum: '$estimatedValue' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'rep',
        },
      },
      { $unwind: '$rep' },
      {
        $project: {
          repName: '$rep.name',
          totalLeads: 1,
          convertedLeads: 1,
          pipelineValue: 1,
        },
      },
      { $sort: { pipelineValue: -1 } },
      { $limit: 8 },
    ]),
  ]);

  const pipelineTotals = pipelineAgg[0] || {
    convertedCount: 0,
    activePipelineValue: 0,
    convertedRevenue: 0,
  };

  const conversionRate =
    totalLeads > 0 ? Number(((pipelineTotals.convertedCount / totalLeads) * 100).toFixed(1)) : 0;

  const intentMap = new Map(intentAgg.map((row) => [row._id, row]));
  const intentDistribution = INTENT_LEVELS.map((level) => ({
    level,
    count: intentMap.get(level)?.count || 0,
    averageScore: Math.round(intentMap.get(level)?.averageScore || 0),
  }));

  const stageMap = new Map(leadsByStageAgg.map((row) => [row._id, row]));
  const leadsByStage = LEAD_STAGES.map((stage) => ({
    stage,
    count: stageMap.get(stage)?.count || 0,
    value: stageMap.get(stage)?.value || 0,
  }));

  const activityTrend = activityTrendAgg.map((row) => ({
    date: row._id,
    events: row.events,
    scorePoints: row.scorePoints,
  }));

  const industryBreakdown = industryAgg.map((row) => ({
    industry: row._id || 'Unspecified',
    companies: row.companies,
    avgIntentScore: Math.round(row.avgIntentScore || 0),
    totalRevenue: row.totalRevenue || 0,
  }));

  const campaignPerformance = campaignPerfAgg.map((row) => ({
    name: row.name,
    status: row.status,
    targeted: row.targeted,
    engaged: row.engaged,
    converted: row.converted,
  }));

  const salesRepPerformance = repPerfAgg.map((row) => ({
    name: row.repName,
    totalLeads: row.totalLeads,
    convertedLeads: row.convertedLeads,
    pipelineValue: row.pipelineValue,
  }));

  const [topIntentCompanies, recentActivities] = await Promise.all([
    Company.find(companyMatch)
      .select('name industry location intentScore intentLevel annualRevenue lastActivityAt')
      .sort({ intentScore: -1, lastActivityAt: -1 })
      .limit(5),
    Activity.find(activityMatch)
      .populate('company', 'name industry intentScore intentLevel')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  return {
    scope: isSalesRep ? 'assigned_to_user' : 'organization',
    metrics: {
      totalCompanies,
      totalContacts,
      totalLeads,
      highIntentAccounts,
      activeCampaigns,
      openTasksCount,
      conversionRate,
      revenuePipeline: pipelineTotals.activePipelineValue,
      convertedRevenue: pipelineTotals.convertedRevenue,
    },
    charts: {
      intentDistribution,
      leadsByStage,
      activityTrend,
      industryBreakdown,
      campaignPerformance,
      salesRepPerformance,
    },
    highlights: {
      topIntentCompanies,
      recentActivities,
    },
  };
};

module.exports = { getDashboardAnalytics };
