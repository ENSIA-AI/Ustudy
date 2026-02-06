export function validateCourseTitle(title, existingCourses = [], excludeId = null) {
  if (!title || title.trim() === '') {
    return { isValid: false, error: 'Course title is required' };
  }

  if (title.trim().length < 3) {
    return { isValid: false, error: 'Title must be at least 3 characters long' };
  }

  const duplicate = existingCourses.find(c => {
    const isExcluded = excludeId && (c._id === excludeId || c.id === excludeId);
    return !isExcluded && c.title.toLowerCase().trim() === title.toLowerCase().trim();
  });

  if (duplicate) {
    return { isValid: false, error: 'A course with this title already exists' };
  }

  return { isValid: true, error: '' };
}

export function validateEmail(email) {
  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true, error: '' };
}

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

  return { isValid: true, error: '', strength };
}

export function validatePasswordConfirmation(password, confirmPassword) {
  if (!confirmPassword || confirmPassword.trim() === '') {
    return { isValid: false, error: 'Please confirm your password' };
  }

  if (password !== confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }

  return { isValid: true, error: '' };
}

export function validateRequired(value, fieldName = 'This field') {
  if (!value || value.toString().trim() === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }
  return { isValid: true, error: '' };
}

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

export function validateCourseForm(courseData, existingCourses = [], excludeId = null) {
  const errors = {};

  const titleValidation = validateCourseTitle(courseData.title, existingCourses, excludeId);
  if (!titleValidation.isValid) {
    errors.title = titleValidation.error;
  }

  const descValidation = validateRequired(courseData.description, 'Description');
  if (!descValidation.isValid) {
    errors.description = descValidation.error;
  }

  const categoryValidation = validateRequired(courseData.category, 'Category');
  if (!categoryValidation.isValid) {
    errors.category = categoryValidation.error;
  }

  const difficultyValidation = validateRequired(courseData.difficulty, 'Difficulty');
  if (!difficultyValidation.isValid) {
    errors.difficulty = difficultyValidation.error;
  }

  const durationValidation = validateRequired(courseData.duration, 'Duration');
  if (!durationValidation.isValid) {
    errors.duration = durationValidation.error;
  }

  const lessonsValidation = validateNumber(courseData.lessons, 1);
  if (!lessonsValidation.isValid) {
    errors.lessons = lessonsValidation.error;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

