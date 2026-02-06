import { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import CourseDetailModal from "./CourseDetailModal";
import "./CourseManagement.css";
import { coursesAPI } from "../../services/api";
import { useCourseRefresh } from "../../context/CourseRefreshContext";

export function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const { triggerRefresh } = useCourseRefresh();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Development",
    difficulty: "Beginner",
    duration: "",
    lessons: 1,
    thumbnail: ""
  });

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        const { courses: data } = await coursesAPI.getAllCourses({ instructorId: user.id });
        setCourses(data || []);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  function getFilteredCourses() {
    let result = [...courses];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      );
    }
    if (category !== "All") {
      result = result.filter(c => c.category === category);
    }
    if (level !== "All") {
      result = result.filter(c => c.difficulty === level);
    }
    return result;
  }

  function resetForm() {
    setFormData({
      title: "",
      description: "",
      category: "Development",
      difficulty: "Beginner",
      duration: "",
      lessons: 1,
      thumbnail: ""
    });
  }

  function openEditForm(course) {
    setFormData({
      course_id: course.course_id,
      title: course.title || "",
      description: course.description || "",
      category: course.category || "Development",
      difficulty: course.difficulty || "Beginner",
      duration: course.duration || "",
      lessons: course.lessons || 1,
      thumbnail: course.thumbnail || ""
    });
    setShowEditForm(true);
  }

  const [errors, setErrors] = useState({});

  function validateForm() {
    const newErrors = {};
    if (!formData.title || formData.title.length < 5) newErrors.title = "Title must be at least 5 characters";
    if (!formData.description || formData.description.length < 10) newErrors.description = "Description must be at least 10 characters";
    if (formData.lessons < 1) newErrors.lessons = "At least 1 lesson required";
    if (formData.thumbnail && !formData.thumbnail.startsWith('http')) newErrors.thumbnail = "Thumbnail must be a valid URL";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await coursesAPI.create(formData);
      setShowCreateForm(false);
      resetForm();
      loadCourses();
      triggerRefresh();
    } catch (err) {
      alert("Failed to create course");
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await coursesAPI.update(formData.course_id, formData);
      setShowEditForm(false);
      resetForm();
      loadCourses();
      triggerRefresh();
    } catch (err) {
      alert("Failed to update course");
    }
  }

  function renderError(field) {
    return errors[field] ? <span className="error-text">{errors[field]}</span> : null;
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await coursesAPI.delete(deleteId);
      setShowDeleteConfirm(false);
      setDeleteId(null);
      loadCourses();
      triggerRefresh();
    } catch (err) {
      alert("Failed to delete course");
    }
  }

  function confirmDelete(courseId) {
    setDeleteId(courseId);
    setShowDeleteConfirm(true);
  }

  const filteredCourses = getFilteredCourses();

  return (
    <div className="section-container">
      <div className="section-header">
        <div className="header-row">
          <div>
            <h2 className="section-title">
              <span className="title-accent">Manage</span> My Courses
            </h2>
            <p className="section-subtitle">Create, edit, and manage your courses</p>
          </div>
          <button className="add-course-btn" onClick={() => setShowCreateForm(true)}>
            <span>+</span> Add Course
          </button>
        </div>
      </div>

      <div className="filters-section">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search your courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-controls">
          <select value={category} onChange={e => setCategory(e.target.value)} className="filter-select">
            <option value="All">All Categories</option>
            <option value="Development">Development</option>
            <option value="Design">Design</option>
            <option value="Business">Business</option>
            <option value="Data Science">Data Science</option>
          </select>
          <select value={level} onChange={e => setLevel(e.target.value)} className="filter-select">
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="results-info">
        <span>{filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}</span>
      </div>

      {loading ? (
        <div className="state-message">
          <div className="loading-spinner"></div>
          <p>Loading your courses...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="state-message empty">
          <span className="empty-icon">📖</span>
          <h3>No courses yet</h3>
          <p>Create your first course to get started!</p>
        </div>
      ) : (
        <div className="courses-grid">
          {filteredCourses.map(course => (
            <div key={course.course_id} className="course-card-wrapper">
              <CourseCard
                course={course}
                variant="grid"
                onClick={() => setSelectedCourse(course)}
              />
              <div className="card-actions">
                <button className="action-btn edit-btn" onClick={() => openEditForm(course)}>
                  <span>✏️</span> Edit
                </button>
                <button className="action-btn delete-btn" onClick={() => confirmDelete(course.course_id)}>
                  <span>🗑️</span> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateForm && (
        <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Course</h2>
              <button className="close-btn" onClick={() => setShowCreateForm(false)}>×</button>
            </div>
            <form onSubmit={handleCreate} className="course-form">
              <div className="form-group">
                <label>Title <span className="required">*</span></label>
                <input
                  type="text"
                  className={errors.title ? "input-error" : ""}
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter course title"
                />
                {renderError('title')}
              </div>
              <div className="form-group">
                <label>Description <span className="required">*</span></label>
                <textarea
                  className={errors.description ? "input-error" : ""}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Describe your course..."
                />
                {renderError('description')}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Business">Business</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={e => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 8 hours"
                  />
                </div>
                <div className="form-group">
                  <label>Lessons</label>
                  <input
                    type="number"
                    min="1"
                    className={errors.lessons ? "input-error" : ""}
                    value={formData.lessons}
                    onChange={e => setFormData({ ...formData, lessons: parseInt(e.target.value) || 1 })}
                  />
                  {renderError('lessons')}
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input
                  type="text"
                  className={errors.thumbnail ? "input-error" : ""}
                  value={formData.thumbnail}
                  onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
                {renderError('thumbnail')}
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={() => { setShowCreateForm(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditForm && (
        <div className="modal-overlay" onClick={() => { setShowEditForm(false); resetForm(); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Course</h2>
              <button className="close-btn" onClick={() => { setShowEditForm(false); resetForm(); }}>×</button>
            </div>
            <form onSubmit={handleUpdate} className="course-form">
              <div className="form-group">
                <label>Title <span className="required">*</span></label>
                <input
                  type="text"
                  className={errors.title ? "input-error" : ""}
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter course title"
                />
                {renderError('title')}
              </div>
              <div className="form-group">
                <label>Description <span className="required">*</span></label>
                <textarea
                  className={errors.description ? "input-error" : ""}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Describe your course..."
                />
                {renderError('description')}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Business">Business</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={e => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 8 hours"
                  />
                </div>
                <div className="form-group">
                  <label>Lessons</label>
                  <input
                    type="number"
                    min="1"
                    className={errors.lessons ? "input-error" : ""}
                    value={formData.lessons}
                    onChange={e => setFormData({ ...formData, lessons: parseInt(e.target.value) || 1 })}
                  />
                  {renderError('lessons')}
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input
                  type="text"
                  className={errors.thumbnail ? "input-error" : ""}
                  value={formData.thumbnail}
                  onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
                {renderError('thumbnail')}
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={() => { setShowEditForm(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content delete-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-icon">🗑️</div>
            <h2>Delete Course</h2>
            <p>Are you sure you want to delete this course? This action cannot be undone.</p>
            <div className="form-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              <button className="danger-btn" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
}

export default CourseManagement;
