export const isValidEmail = (email = '') => /^\S+@\S+\.\S+$/.test(String(email).trim());

export const validateRequired = (value, label) => {
  if (!String(value ?? '').trim()) {
    return `${label} is required.`;
  }
  return '';
};

export const validatePassword = (password = '') => {
  if (String(password).length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return '';
};
