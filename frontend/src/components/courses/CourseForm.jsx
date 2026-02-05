import { useState } from 'react';

const difficultyOptions = ["Beginner", "Intermediate", "Advanced"];
const statusOptions = ["Draft", "Published", "Archived"];

export default function CourseForm({ course, onChange, onSubmit, onCancel, isEditing = false }) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    const newValue = name === "price" || name === "lessons" ? Number(value) : value;
    onChange({ ...course, [name]: newValue });
    setTouched(prev => ({ ...prev, [name]: true }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    let error = '';
    if (name === 'title' && (!value || value.trim().length < 3)) {
      error = 'Title must be at least 3 characters';
    } else if (name === 'description' && (!value || value.trim() === '')) {
      error = 'Description is required';
    } else if (name === 'category' && (!value || value.trim() === '')) {
      error = 'Category is required';
    } else if (name === 'difficulty' && (!value || value.trim() === '')) {
      error = 'Difficulty is required';
    } else if (name === 'duration' && (!value || value.trim() === '')) {
      error = 'Duration is required';
    } else if (name === 'price' && (isNaN(value) || value < 0)) {
      error = 'Price must be a non-negative number';
    } else if (name === 'lessons' && (isNaN(value) || value < 1)) {
      error = 'Lessons must be at least 1';
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  }

  function validate() {
    const newErrors = {};
    if (!course.title || course.title.trim().length < 3) newErrors.title = 'Title must be at least 3 characters';
    if (!course.description || course.description.trim() === '') newErrors.description = 'Description is required';
    if (!course.category || course.category.trim() === '') newErrors.category = 'Category is required';
    if (!course.difficulty || course.difficulty.trim() === '') newErrors.difficulty = 'Difficulty is required';
    if (!course.duration || course.duration.trim() === '') newErrors.duration = 'Duration is required';
    if (isNaN(course.price) || course.price < 0) newErrors.price = 'Price must be a non-negative number';
    if (isNaN(course.lessons) || course.lessons < 1) newErrors.lessons = 'Lessons must be at least 1';
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const allTouched = { title: true, description: true, category: true, difficulty: true, duration: true, price: true, lessons: true };
    setTouched(allTouched);
    
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSubmit();
  }

  function isFormValid() {
    const newErrors = validate();
    return Object.keys(newErrors).length === 0;
  }

  function getInputClass(fieldName) {
    const baseClass = 'course-form__input';
    if (touched[fieldName]) {
      if (errors[fieldName]) return `${baseClass} course-form__input--error`;
      return `${baseClass} course-form__input--valid`;
    }
    return baseClass;
  }

  return (
    <form className="course-form" onSubmit={handleSubmit}>
      <label className="course-form__group">
        <span>Title *</span>
        <input name="title" className={getInputClass('title')} value={course.title} onChange={handleChange} onBlur={handleBlur} placeholder="Enter course title" />
        {touched.title && errors.title && <span className="course-form__error">{errors.title}</span>}
      </label>

      <label className="course-form__group">
        <span>Description *</span>
        <textarea name="description" className={`course-form__textarea ${touched.description && errors.description ? 'course-form__input--error' : touched.description ? 'course-form__input--valid' : ''}`} value={course.description} onChange={handleChange} onBlur={handleBlur} rows={3} placeholder="Enter course description" />
        {touched.description && errors.description && <span className="course-form__error">{errors.description}</span>}
      </label>

      <label className="course-form__group">
        <span>Category *</span>
        <input name="category" className={getInputClass('category')} value={course.category} onChange={handleChange} onBlur={handleBlur} placeholder="e.g., Web Development" />
        {touched.category && errors.category && <span className="course-form__error">{errors.category}</span>}
      </label>

      <label className="course-form__group">
        <span>Difficulty *</span>
        <select name="difficulty" className={getInputClass('difficulty')} value={course.difficulty} onChange={handleChange} onBlur={handleBlur}>
          <option value="">Select difficulty</option>
          {difficultyOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        {touched.difficulty && errors.difficulty && <span className="course-form__error">{errors.difficulty}</span>}
      </label>

      <label className="course-form__group">
        <span>Duration *</span>
        <input name="duration" className={getInputClass('duration')} value={course.duration} onChange={handleChange} onBlur={handleBlur} placeholder="e.g., 8 weeks" />
        {touched.duration && errors.duration && <span className="course-form__error">{errors.duration}</span>}
      </label>

      <label className="course-form__group">
        <span>Price ($)</span>
        <input name="price" type="number" min="0" className={getInputClass('price')} value={course.price} onChange={handleChange} onBlur={handleBlur} placeholder="0 for free" />
        {touched.price && errors.price && <span className="course-form__error">{errors.price}</span>}
      </label>

      <label className="course-form__group">
        <span>Lessons *</span>
        <input name="lessons" type="number" min="1" className={getInputClass('lessons')} value={course.lessons} onChange={handleChange} onBlur={handleBlur} />
        {touched.lessons && errors.lessons && <span className="course-form__error">{errors.lessons}</span>}
      </label>

      <label className="course-form__group">
        <span>Thumbnail URL</span>
        <input name="thumbnail" className="course-form__input" value={course.thumbnail} onChange={handleChange} placeholder="https://example.com/image.jpg" />
      </label>

      <label className="course-form__group">
        <span>Course Link</span>
        <input name="driveLink" className="course-form__input" value={course.driveLink || ''} onChange={handleChange} placeholder="https://drive.google.com/file/..." />
      </label>

      {isEditing && (
        <label className="course-form__group">
          <span>Status</span>
          <select name="status" className="course-form__select" value={course.status} onChange={handleChange}>
            {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </label>
      )}

      <div className="course-form__actions">
        <button type="button" className="course-form__button course-form__button--cancel" onClick={onCancel}>Cancel</button>
        <button type="submit" className="course-form__button course-form__button--submit" disabled={!isFormValid()}>{isEditing ? "Save Changes" : "Create Course"}</button>
      </div>
    </form>
  );
}
