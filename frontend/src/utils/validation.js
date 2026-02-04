// Validation Helper Functions
// Contains all validation logic for forms and inputs

/**
 * Validates course title
 * @param {string} title - Course title to validate
 * @param {Array} existingCourses - Array of existing courses to check for duplicates
 * @param {string} excludeId - Course ID to exclude from duplicate check (for editing)
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validateCourseTitle(title, existingCourses = [], excludeId = null) {
  // Check if empty
  if (!title || title.trim() === '') {
    return { isValid: false, error: 'Course title is required' };
  }

  // Check minimum length
  if (title.trim().length < 3) {
    return { isValid: false, error: 'Title must be at least 3 characters long' };
  }

  // Check for duplicates (case-insensitive)
  const duplicate = existingCourses.find(c => {
    const isExcluded = excludeId && (c._id === excludeId || c.id === excludeId);
    return !isExcluded && c.title.toLowerCase().trim() === title.toLowerCase().trim();
  });

  if (duplicate) {
    return { isValid: false, error: 'A course with this title already exists' };
  }

  return { isValid: true, error: '' };
}

/**
 * Validates email format
 * @param {string} email - Email to validate
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validateEmail(email) {
  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }

  // Simple email regex pattern
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true, error: '' };
}

/**
 * Validates password strength
 * @param {string} password - Password to validate
 * @param {number} minLength - Minimum password length (default: 6)
 * @returns {Object} { isValid: boolean, error: string, strength: string }
 */
export function validatePassword(password, minLength = 6) {
  if (!password || password.trim() === '') {
    return { isValid: false, error: 'Password is required', strength: 'weak' };
  }

  if (password.length < minLength) {
    return { 
      isValid: false, 
      error: `Password must be at least ${minLength} characters long`, 
      strength: 'weak' 
    };
  }

  // Check for character types
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  let strength = 'weak';
  if (hasUpperCase && hasLowerCase && hasNumber) {
    strength = 'medium';
  }
  if (hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar) {
    strength = 'strong';
  }

  // For basic validation, we just require minimum length
  // Strength is informational
  return { isValid: true, error: '', strength };
}

/**
 * Validates password confirmation
 * @param {string} password - Original password
 * @param {string} confirmPassword - Confirmation password
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validatePasswordConfirmation(password, confirmPassword) {
  if (!confirmPassword || confirmPassword.trim() === '') {
    return { isValid: false, error: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }

  return { isValid: true, error: '' };
}

/**
 * Validates required field
 * @param {string} value - Value to validate
 * @param {string} fieldName - Name of the field for error message
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validateRequired(value, fieldName = 'This field') {
  if (!value || value.toString().trim() === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true, error: '' };
}

/**
 * Validates number field
 * @param {number} value - Number to validate
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value (optional)
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validateNumber(value, min = 0, max = null) {
  if (value === null || value === undefined || isNaN(value)) {
    return { isValid: false, error: 'Please enter a valid number' };
  }

  if (value < min) {
    return { isValid: false, error: `Value must be at least ${min}` };
  }

  if (max !== null && value > max) {
    return { isValid: false, error: `Value must be at most ${max}` };
  }

  return { isValid: true, error: '' };
}

/**
 * Validates search query
 * @param {string} query - Search query to validate
 * @returns {Object} { isValid: boolean, error: string, trimmed: string }
 */
export function validateSearchQuery(query) {
  const trimmed = query ? query.trim() : '';
  
  if (trimmed.length === 0) {
    return { isValid: false, error: 'Search query cannot be empty', trimmed: '' };
  }

  if (trimmed.length < 2) {
    return { isValid: false, error: 'Search query must be at least 2 characters', trimmed };
  }

  return { isValid: true, error: '', trimmed };
}

/**
 * Validates course form data
 * @param {Object} courseData - Course data to validate
 * @param {Array} existingCourses - Existing courses for duplicate check
 * @param {string} excludeId - Course ID to exclude (for editing)
 * @returns {Object} { isValid: boolean, errors: Object }
 */
export function validateCourseForm(courseData, existingCourses = [], excludeId = null) {
  const errors = {};

  // Validate title
  const titleValidation = validateCourseTitle(courseData.title, existingCourses, excludeId);
  if (!titleValidation.isValid) {
    errors.title = titleValidation.error;
  }

  // Validate description
  const descValidation = validateRequired(courseData.description, 'Description');
  if (!descValidation.isValid) {
    errors.description = descValidation.error;
  }

  // Validate category
  const categoryValidation = validateRequired(courseData.category, 'Category');
  if (!categoryValidation.isValid) {
    errors.category = categoryValidation.error;
  }

  // Validate difficulty
  const difficultyValidation = validateRequired(courseData.difficulty, 'Difficulty');
  if (!difficultyValidation.isValid) {
    errors.difficulty = difficultyValidation.error;
  }

  // Validate duration
  const durationValidation = validateRequired(courseData.duration, 'Duration');
  if (!durationValidation.isValid) {
    errors.duration = durationValidation.error;
  }

  // Validate price
  const priceValidation = validateNumber(courseData.price, 0);
  if (!priceValidation.isValid) {
    errors.price = priceValidation.error;
  }

  // Validate lessons
  const lessonsValidation = validateNumber(courseData.lessons, 1);
  if (!lessonsValidation.isValid) {
    errors.lessons = lessonsValidation.error;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

