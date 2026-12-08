export const USER_ROLES = Object.freeze({
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_REPRESENTATIVE: 'sales_representative',
  MARKETING_MANAGER: 'marketing_manager',
});

export const ROLE_OPTIONS = [
  { value: USER_ROLES.SALES_REPRESENTATIVE, label: 'Sales Representative' },
  { value: USER_ROLES.SALES_MANAGER, label: 'Sales Manager' },
  { value: USER_ROLES.MARKETING_MANAGER, label: 'Marketing Manager' },
  { value: USER_ROLES.ADMIN, label: 'Admin' },
];

export const ROLE_LABELS = Object.freeze({
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.SALES_MANAGER]: 'Sales Manager',
  [USER_ROLES.SALES_REPRESENTATIVE]: 'Sales Representative',
  [USER_ROLES.MARKETING_MANAGER]: 'Marketing Manager',
});

export const ROLE_SCOPE_DESCRIPTIONS = Object.freeze({
  [USER_ROLES.ADMIN]: 'Full platform access, user & role administration, and system settings',
  [USER_ROLES.SALES_MANAGER]: 'Sales team oversight, account/lead assignment, and sales analytics',
  [USER_ROLES.SALES_REPRESENTATIVE]: 'Assigned accounts, lead progression, notes, and follow-up tasks',
  [USER_ROLES.MARKETING_MANAGER]: 'Audience targeting, marketing campaigns, and campaign analytics',
});

export const COMPANY_SIZES = ['Small', 'Medium', 'Large'];

export const COMPANY_STATUSES = ['Prospect', 'Customer', 'Inactive'];

export const INTENT_CLASSIFICATIONS = Object.freeze({
  LOW: 'Low Intent',
  MEDIUM: 'Medium Intent',
  HIGH: 'High Intent',
});

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Converted',
  'Lost',
];

export const CAMPAIGN_STATUSES = ['Draft', 'Active', 'Completed'];

export const CAMPAIGN_ENGAGEMENT_STATUSES = [
  'Targeted',
  'Engaged',
  'Enquired',
  'Converted',
];

export const ACTIVITY_TYPES = Object.freeze({
  HOMEPAGE_VISIT: 'Homepage Visit',
  PRODUCT_VISIT: 'Product Page Visit',
  PRICING_VISIT: 'Pricing Page Visit',
  BROCHURE_DOWNLOAD: 'Brochure Download',
  CONTACT_SUBMISSION: 'Contact Form Submission',
  REPEATED_VISIT: 'Repeated Website Visits',
});

export const ACTIVITY_POINTS = Object.freeze({
  [ACTIVITY_TYPES.HOMEPAGE_VISIT]: 5,
  [ACTIVITY_TYPES.PRODUCT_VISIT]: 10,
  [ACTIVITY_TYPES.PRICING_VISIT]: 20,
  [ACTIVITY_TYPES.BROCHURE_DOWNLOAD]: 15,
  [ACTIVITY_TYPES.CONTACT_SUBMISSION]: 30,
  [ACTIVITY_TYPES.REPEATED_VISIT]: 10,
});
