const ROLES = Object.freeze({
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_REP: 'sales_representative',
  MARKETING_MANAGER: 'marketing_manager',
});

const ROLE_LIST = Object.values(ROLES);

const COMPANY_STATUSES = Object.freeze(['active', 'inactive', 'archived']);
const COMPANY_SIZES = Object.freeze(['1-10', '11-50', '51-200', '201-500', '500+']);
const INTENT_LEVELS = Object.freeze(['Low', 'Medium', 'High']);

const LEAD_STAGES = Object.freeze([
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Converted',
  'Lost',
]);

const ACTIVITY_TYPES = Object.freeze([
  'homepage_visit',
  'product_page_visit',
  'pricing_page_visit',
  'brochure_download',
  'contact_form_submission',
  'repeated_visit',
]);

const ACTIVITY_SCORES = Object.freeze({
  homepage_visit: 5,
  product_page_visit: 10,
  pricing_page_visit: 20,
  brochure_download: 15,
  contact_form_submission: 30,
  repeated_visit: 10,
});

const CAMPAIGN_STATUSES = Object.freeze(['Draft', 'Active', 'Completed']);
const CAMPAIGN_ACCOUNT_STATUSES = Object.freeze(['targeted', 'engaged', 'converted']);

const TASK_STATUSES = Object.freeze(['Pending', 'In Progress', 'Completed', 'Overdue']);
const TASK_PRIORITIES = Object.freeze(['Low', 'Medium', 'High']);

const NOTIFICATION_TYPES = Object.freeze([
  'high_intent_company',
  'lead_assigned',
  'lead_status_updated',
  'task_assigned',
  'task_due',
  'contact_inquiry',
]);

const MAX_INTENT_SCORE = 100;

module.exports = {
  ROLES,
  ROLE_LIST,
  COMPANY_STATUSES,
  COMPANY_SIZES,
  INTENT_LEVELS,
  LEAD_STAGES,
  ACTIVITY_TYPES,
  ACTIVITY_SCORES,
  CAMPAIGN_STATUSES,
  CAMPAIGN_ACCOUNT_STATUSES,
  TASK_STATUSES,
  TASK_PRIORITIES,
  NOTIFICATION_TYPES,
  MAX_INTENT_SCORE,
};
