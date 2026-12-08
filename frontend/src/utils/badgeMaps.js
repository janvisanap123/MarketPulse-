import { ROLE_LABELS, USER_ROLES } from './constants';

export const ROLE_BADGE_MAP = Object.freeze({
  [USER_ROLES.ADMIN]: {
    label: ROLE_LABELS[USER_ROLES.ADMIN],
    variant: 'admin',
  },
  [USER_ROLES.SALES_MANAGER]: {
    label: ROLE_LABELS[USER_ROLES.SALES_MANAGER],
    variant: 'sales-manager',
  },
  [USER_ROLES.SALES_REPRESENTATIVE]: {
    label: ROLE_LABELS[USER_ROLES.SALES_REPRESENTATIVE],
    variant: 'sales-rep',
  },
  [USER_ROLES.MARKETING_MANAGER]: {
    label: ROLE_LABELS[USER_ROLES.MARKETING_MANAGER],
    variant: 'marketing-manager',
  },
});

export const getRoleBadgeProps = (role) =>
  ROLE_BADGE_MAP[role] || {
    label: role || 'Unknown',
    variant: 'neutral',
  };

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getIntentBadgeProps = (classification = 'Low Intent') => {
  if (classification === 'High Intent') {
    return { label: 'High Intent', variant: 'intent-high' };
  }
  if (classification === 'Medium Intent') {
    return { label: 'Medium Intent', variant: 'intent-medium' };
  }
  return { label: 'Low Intent', variant: 'intent-low' };
};

export const getCompanyStatusBadgeProps = (status = 'Prospect') => {
  if (status === 'Customer') return { label: 'Customer', variant: 'success' };
  if (status === 'Prospect') return { label: 'Prospect', variant: 'info' };
  return { label: 'Inactive', variant: 'neutral' };
};

export const getLeadStatusBadgeProps = (status = 'New') => {
  const map = {
    New: { label: 'New', variant: 'neutral' },
    Contacted: { label: 'Contacted', variant: 'info' },
    Qualified: { label: 'Qualified', variant: 'indigo' },
    Proposal: { label: 'Proposal', variant: 'cyan' },
    Negotiation: { label: 'Negotiation', variant: 'warning' },
    Converted: { label: 'Converted', variant: 'success' },
    Lost: { label: 'Lost', variant: 'error' },
  };
  return map[status] || { label: status, variant: 'neutral' };
};

export const getCampaignStatusBadgeProps = (status = 'Draft') => {
  if (status === 'Active') return { label: 'Active', variant: 'success' };
  if (status === 'Completed') return { label: 'Completed', variant: 'indigo' };
  return { label: 'Draft', variant: 'neutral' };
};

export const getEngagementBadgeProps = (status = 'Targeted') => {
  const map = {
    Targeted: { label: 'Targeted', variant: 'neutral' },
    Engaged: { label: 'Engaged', variant: 'info' },
    Enquired: { label: 'Enquired', variant: 'warning' },
    Converted: { label: 'Converted', variant: 'success' },
  };
  return map[status] || { label: status, variant: 'neutral' };
};

export const formatCurrency = (value = 0) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
