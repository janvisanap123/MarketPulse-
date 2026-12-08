const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email) => {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return '';
};

export const validateName = (name) => {
  const trimmed = String(name || '').trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  if (trimmed.length > 80) return 'Name must not exceed 80 characters.';
  return '';
};

export const getPasswordChecks = (password = '') => ({
  minLength: password.length >= 8,
  hasLetter: /[A-Za-z]/.test(password),
  hasNumber: /\d/.test(password),
});

export const validatePassword = (password) => {
  if (!password) return 'Password is required.';
  const checks = getPasswordChecks(password);
  if (!checks.minLength) return 'Password must be at least 8 characters long.';
  if (!checks.hasLetter || !checks.hasNumber) {
    return 'Password must contain at least one letter and one number.';
  }
  return '';
};

export const validateRequired = (value, label = 'This field') => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return `${label} is required.`;
  return '';
};

export const validateOptionalEmail = (email) => {
  const trimmed = String(email || '').trim();
  if (!trimmed) return '';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return '';
};

export const validateOptionalUrl = (url) => {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (!/^(https?:\/\/)?[^\s.]+\.[^\s]+/i.test(trimmed)) {
    return 'Enter a valid website URL (e.g., https://example.com).';
  }
  return '';
};

export const validateNonNegativeNumber = (value, label = 'Value') => {
  if (value === '' || value === null || value === undefined) return '';
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return `${label} must be 0 or greater.`;
  return '';
};
