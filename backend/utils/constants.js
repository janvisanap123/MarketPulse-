const USER_ROLES = Object.freeze({
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_REPRESENTATIVE: 'sales_representative',
  MARKETING_MANAGER: 'marketing_manager',
});

const ALL_ROLES = Object.freeze(Object.values(USER_ROLES));

const PUBLIC_REGISTER_ROLE = USER_ROLES.SALES_REPRESENTATIVE;

const ROLE_LABELS = Object.freeze({
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.SALES_MANAGER]: 'Sales Manager',
  [USER_ROLES.SALES_REPRESENTATIVE]: 'Sales Representative',
  [USER_ROLES.MARKETING_MANAGER]: 'Marketing Manager',
});

const COOKIE_NAMES = Object.freeze({
  AUTH: 'mp_token',
  CSRF: 'mp_csrf',
});

const COMPANY_SIZES = Object.freeze(['Small', 'Medium', 'Large']);

const COMPANY_STATUSES = Object.freeze(['Prospect', 'Customer', 'Inactive']);

const INTENT_CLASSIFICATIONS = Object.freeze({
  LOW: 'Low Intent',
  MEDIUM: 'Medium Intent',
  HIGH: 'High Intent',
});

const LEAD_STATUSES = Object.freeze([
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Converted',
  'Lost',
]);

const ACTIVITY_TYPES = Object.freeze({
  HOMEPAGE_VISIT: 'Homepage Visit',
  PRODUCT_VISIT: 'Product Page Visit',
  PRICING_VISIT: 'Pricing Page Visit',
  BROCHURE_DOWNLOAD: 'Brochure Download',
  CONTACT_SUBMISSION: 'Contact Form Submission',
  REPEATED_VISIT: 'Repeated Website Visits',
});

const ALL_ACTIVITY_TYPES = Object.freeze(Object.values(ACTIVITY_TYPES));

const ACTIVITY_POINTS = Object.freeze({
  [ACTIVITY_TYPES.HOMEPAGE_VISIT]: 5,
  [ACTIVITY_TYPES.PRODUCT_VISIT]: 10,
  [ACTIVITY_TYPES.PRICING_VISIT]: 20,
  [ACTIVITY_TYPES.BROCHURE_DOWNLOAD]: 15,
  [ACTIVITY_TYPES.CONTACT_SUBMISSION]: 30,
  [ACTIVITY_TYPES.REPEATED_VISIT]: 10,
});

const CAMPAIGN_STATUSES = Object.freeze(['Draft', 'Active', 'Completed']);

const CAMPAIGN_ENGAGEMENT_STATUSES = Object.freeze([
  'Targeted',
  'Engaged',
  'Enquired',
  'Converted',
]);

module.exports = {
  USER_ROLES,
  ALL_ROLES,
  PUBLIC_REGISTER_ROLE,
  ROLE_LABELS,
  COOKIE_NAMES,
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_CLASSIFICATIONS,
  LEAD_STATUSES,
  ACTIVITY_TYPES,
  ALL_ACTIVITY_TYPES,
  ACTIVITY_POINTS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_ENGAGEMENT_STATUSES,
};
