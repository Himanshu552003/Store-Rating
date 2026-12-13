// same rules as the backend so users get errors before submitting

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  const value = name.trim();
  if (!value) return 'Name is required';
  if (value.length < 20) return 'Name must be at least 20 characters';
  if (value.length > 60) return 'Name must not exceed 60 characters';
  return '';
}

// store names have no minimum length, only the database limit of 60
export function validateStoreName(name) {
  const value = name.trim();
  if (!value) return 'Store name is required';
  if (value.length > 60) return 'Store name must not exceed 60 characters';
  return '';
}

export function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Email is required';
  if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address';
  return '';
}

export function validateAddress(address) {
  const value = address.trim();
  if (!value) return 'Address is required';
  if (value.length > 400) return 'Address must not exceed 400 characters';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 16) return 'Password must not exceed 16 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain at least one special character';
  return '';
}

// runs the given validators and returns only the fields that have errors
export function validateFields(values, validators) {
  const errors = {};
  Object.keys(validators).forEach((field) => {
    const message = validators[field](values[field] || '');
    if (message) errors[field] = message;
  });
  return errors;
}
