import { useState, useEffect } from 'react';
import { validateCourseForm, validateCourseTitle } from '../../utils/validation';

// Course Form Component
// Handles creating and editing courses with comprehensive validation
const difficultyOptions = ["Beginner", "Intermediate", "Advanced"];
const statusOptions = ["Draft", "Published", "Archived"];

export default function CourseForm({
  course,
  onChange,
  onSubmit,
  onCancel,
  isEditing = false,
  existingCourses = [],
}) {
  // Validation state for each field
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Validate title in real-time (for duplicate check)
  useEffect(() => {
    if (touched.title && course.title) {
      const validation = validateCourseTitle(
        course.title, 
        existingCourses, 
        isEditing ? (course._id || course.id) : null
      );
      setErrors(prev => ({ ...prev, title: validation.isValid ? '' : validation.error }));
    }
  }, [course.title, touched.title, existingCourses, isEditing, course._id, course.id]);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;
    const newValue = name === "price" || name === "lessons" ? Number(value) : value;
    
    onChange({
      ...course,
      [name]: newValue,
    });

    // Mark field as touched
    setTouched(prev => ({ ...prev, [name]: true }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate on blur
  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched(prev => ({ ...prev, [name]: true }));

    // Validate specific field
    if (name === 'title') {
      const validation = validateCourseTitle(
        value, 
        existingCourses, 
        isEditing ? (course._id || course.id) : null
      );
      setErrors(prev => ({ ...prev, title: validation.isValid ? '' : validation.error }));
    } else if (name === 'description' && (!value || value.trim() === '')) {
      setErrors(prev => ({ ...prev, description: 'Description is required' }));
    } else if (name === 'category' && (!value || value.trim() === '')) {
      setErrors(prev => ({ ...prev, category: 'Category is required' }));
    } else if (name === 'difficulty' && (!value || value.trim() === '')) {
      setErrors(prev => ({ ...prev, difficulty: 'Difficulty is required' }));
    } else if (name === 'duration' && (!value || value.trim() === '')) {
      setErrors(prev => ({ ...prev, duration: 'Duration is required' }));
    } else if (name === 'price' && (isNaN(value) || value < 0)) {
      setErrors(prev => ({ ...prev, price: 'Price must be a non-negative number' }));
    } else if (name === 'lessons' && (isNaN(value) || value < 1)) {
      setErrors(prev => ({ ...prev, lessons: 'Lessons must be at least 1' }));
    }
  };

  // Validate form before submission
  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Mark all fields as touched
    const allTouched = {
      title: true,
      description: true,
      category: true,
      difficulty: true,
      duration: true,
      price: true,
      lessons: true,
    };
    setTouched(allTouched);

    // Validate entire form
    const validation = validateCourseForm(course, existingCourses, isEditing ? (course._id || course.id) : null);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // If valid, submit
    onSubmit();
  };

  // Check if form is valid
  const isFormValid = () => {
    const validation = validateCourseForm(course, existingCourses, isEditing ? (course._id || course.id) : null);
    return validation.isValid;
  };

  // Get input validation class
  const getInputClass = (fieldName) => {
    const baseClass = `course-form__input`;
    if (touched[fieldName]) {
      if (errors[fieldName]) {
        return `${baseClass} course-form__input--error`;
      }
      return `${baseClass} course-form__input--valid`;
    }
    return baseClass;
  };

  return (
    <form className="course-form" onSubmit={handleSubmit}>
      <label className="course-form__group">
        <span>Title *</span>
        <input
          name="title"
          className={getInputClass('title')}
          value={course.title}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter course title (min 3 characters)"
        />
        {touched.title && errors.title && (
          <span className="course-form__error">{errors.title}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Description *</span>
        <textarea
          name="description"
          className={`course-form__textarea ${touched.description && errors.description ? 'course-form__input--error' : touched.description ? 'course-form__input--valid' : ''}`}
          value={course.description}
          onChange={handleChange}
          onBlur={handleBlur}
          rows={3}
          placeholder="Enter course description"
        />
        {touched.description && errors.description && (
          <span className="course-form__error">{errors.description}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Category *</span>
        <input
          name="category"
          className={getInputClass('category')}
          value={course.category}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="e.g., Web Development, Data Science"
        />
        {touched.category && errors.category && (
          <span className="course-form__error">{errors.category}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Difficulty *</span>
        <select
          name="difficulty"
          className={getInputClass('difficulty')}
          value={course.difficulty}
          onChange={handleChange}
          onBlur={handleBlur}
        >
          <option value="">Select difficulty</option>
          {difficultyOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {touched.difficulty && errors.difficulty && (
          <span className="course-form__error">{errors.difficulty}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Duration *</span>
        <input
          name="duration"
          className={getInputClass('duration')}
          value={course.duration}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="e.g., 8 weeks, 10 weeks"
        />
        {touched.duration && errors.duration && (
          <span className="course-form__error">{errors.duration}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Price ($)</span>
        <input
          name="price"
          type="number"
          min="0"
          className={getInputClass('price')}
          value={course.price}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="0 for free courses"
        />
        {touched.price && errors.price && (
          <span className="course-form__error">{errors.price}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Lessons *</span>
        <input
          name="lessons"
          type="number"
          min="1"
          className={getInputClass('lessons')}
          value={course.lessons}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {touched.lessons && errors.lessons && (
          <span className="course-form__error">{errors.lessons}</span>
        )}
      </label>

      <label className="course-form__group">
        <span>Thumbnail URL</span>
        <input
          name="thumbnail"
          className="course-form__input"
          value={course.thumbnail}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
        />
      </label>

      {isEditing && (
        <label className="course-form__group">
          <span>Status</span>
          <select
            name="status"
            className="course-form__select"
            value={course.status}
            onChange={handleChange}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="course-form__actions">
        <button type="button" className="course-form__button course-form__button--cancel" onClick={onCancel}>
          Cancel
        </button>
        <button 
          type="submit" 
          className="course-form__button course-form__button--submit"
          disabled={!isFormValid()}
        >
          {isEditing ? "Save Changes" : "Create Course"}
        </button>
      </div>
    </form>
  );
}
