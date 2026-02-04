import { useState, useEffect } from "react";
import { USER_TYPE, USER_PROFILE } from "../../userConfig";
import "../../styles/courses/courses.css";
import { coursesAPI } from "../../services/api";

const currentUser = USER_PROFILE[USER_TYPE];

export function CoursesPage() {
  const [activeTab, setActiveTab] = useState("my-courses");
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [formTouched, setFormTouched] = useState({});
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");
  
  const [enrollSearchQuery, setEnrollSearchQuery] = useState("");
  const [enrollCategory, setEnrollCategory] = useState("All");
  const [enrollDifficulty, setEnrollDifficulty] = useState("All");
  const [enrollPrice, setEnrollPrice] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  const [instructorSearch, setInstructorSearch] = useState("");
  const [instructorCategory, setInstructorCategory] = useState("All");
  const [instructorStatus, setInstructorStatus] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeleteingCourse] = useState(null);
  
  const isStudent = USER_TYPE === 'student';

  useEffect(() => {
    async function fetchCourses() {
      try {
        const { courses } = await coursesAPI.getAllCourses();
        setCourses(courses);
      } catch {}
    }
    async function fetchEnrollments() {
      try {
        const enrolled = await coursesAPI.getEnrolledCourses(currentUser.email);
        setEnrolledCourses(enrolled);
      } catch {}
    }
    fetchCourses();
    if (isStudent) fetchEnrollments();
  }, []);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = searchQuery === "" || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "All" || course.difficulty === selectedDifficulty;
    const matchesPrice = selectedPrice === "All" ||
      (selectedPrice === "Free" && course.price === 0) ||
      (selectedPrice === "Paid" && course.price > 0);
    return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
  });

  const filteredEnrolledCourses = enrolledCourses.filter(course => {
    const matchesSearch = searchQuery === "" || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (course.description && course.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "All" || course.difficulty === selectedDifficulty;
    const matchesPrice = selectedPrice === "All" ||
      (selectedPrice === "Free" && course.price === 0) ||
      (selectedPrice === "Paid" && course.price > 0);
    return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
  });

  const filteredCatalogCourses = courses.filter(course => {
    const matchesSearch = enrollSearchQuery === "" || 
      course.title.toLowerCase().includes(enrollSearchQuery.toLowerCase()) ||
      (course.description && course.description.toLowerCase().includes(enrollSearchQuery.toLowerCase()));
    const matchesCategory = enrollCategory === "All" || course.category === enrollCategory;
    const matchesDifficulty = enrollDifficulty === "All" || course.difficulty === enrollDifficulty;
    const matchesPrice = enrollPrice === "All" ||
      (enrollPrice === "Free" && course.price === 0) ||
      (enrollPrice === "Paid" && course.price > 0);
    return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
  });

  const isEnrolled = (courseId) => enrolledCourses.some(c => c.id === courseId);

  const handleEnroll = async (course) => {
    try {
      await coursesAPI.enroll(currentUser.email, course.id);
      setEnrolledCourses(prev => [...prev, course]);
      setSelectedCourse(null);
    } catch {}
  };

  const handleUnenroll = async (courseId) => {
    if (!window.confirm('Are you sure you want to unenroll from this course?')) return;
    try {
      await coursesAPI.unenroll(currentUser.email, courseId);
      setEnrolledCourses(prev => prev.filter(c => c.id !== courseId));
    } catch {}
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedDifficulty("All");
    setSelectedPrice("All");
  };

  const handleResetEnrollFilters = () => {
    setEnrollSearchQuery("");
    setEnrollCategory("All");
    setEnrollDifficulty("All");
    setEnrollPrice("All");
  };

  if (isStudent) {
    return (
      <div className="course-hub">
        <div className="course-hub__header">
          <h1 className="course-hub__title">Course Hub</h1>
          <p className="course-hub__subtitle">
            Discover, enroll, and manage your learning journey
          </p>
        </div>

        <div className="course-hub__tabs">
          <button
            onClick={() => setActiveTab("my-courses")}
            className={`course-hub__tab ${activeTab === "my-courses" ? "course-hub__tab--active" : ""}`}
          >
            My Courses
          </button>
          <button
            onClick={() => setActiveTab("enroll")}
            className={`course-hub__tab ${activeTab === "enroll" ? "course-hub__tab--active" : ""}`}
          >
            Enroll
          </button>
        </div>

        <div className="course-hub__content">
          {activeTab === "my-courses" ? (
            <div className="my-courses-section">
              <div className="section-header">
                <h2>My Enrolled Courses</h2>
              </div>

              <div className="filters-row">
                <div className="search-box">
                  <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <input 
                    type="text" 
                    placeholder="Search enrolled courses..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select 
                  className="filter-dropdown"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">Category: All</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Design">Design</option>
                  <option value="Mobile Development">Mobile Development</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="DevOps">DevOps</option>
                </select>
                <select 
                  className="filter-dropdown"
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                >
                  <option value="All">Difficulty: All</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <select 
                  className="filter-dropdown"
                  value={selectedPrice}
                  onChange={(e) => setSelectedPrice(e.target.value)}
                >
                  <option value="All">Price: All</option>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
                <button 
                  className="reset-filters-btn"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>

              {filteredEnrolledCourses.length === 0 && enrolledCourses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">📚</div>
                  <h3 className="empty-state__title">You're not enrolled in any courses yet</h3>
                  <p className="empty-state__text">Start your learning journey by exploring our course catalog</p>
                  <button 
                    className="empty-state__cta"
                    onClick={() => setActiveTab("enroll")}
                  >
                    Browse Courses
                  </button>
                </div>
              ) : filteredEnrolledCourses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">🔍</div>
                  <h3 className="empty-state__title">No courses found</h3>
                  <p className="empty-state__text">Try adjusting your filters or search query</p>
                  <button 
                    className="empty-state__cta"
                    onClick={handleResetFilters}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="courses-grid">
                  {filteredEnrolledCourses.map(course => (
                    <div key={course.id} className="enrolled-course-card">
                      <div className="course-thumbnail">
                        <img src={course.thumbnail} alt={course.title} />
                      </div>
                      <div className="course-progress">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{width: `${course.progress || 0}%`}}></div>
                        </div>
                        <span className="progress-text">{course.progress || 0}% Complete</span>
                      </div>
                      <div className="course-content">
                        <h3>{course.title}</h3>
                        <p className="course-category">{course.category}</p>
                        <p className="course-description">{course.description}</p>
                        <div className="course-meta">
                          <span className="meta-item">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M8 1v7l5 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                            </svg>
                            {course.duration}
                          </span>
                          <span className="meta-item">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M2 5h12M2 8h12M2 11h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                            </svg>
                            {course.lessons} lessons
                          </span>
                        </div>
                        <div className="course-actions">
                          <button className="continue-btn">Continue Learning</button>
                          <button 
                            className="unenroll-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUnenroll(course.id);
                            }}
                          >
                            Unenroll
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="enroll-section">
              <div className="section-header">
                <h2>Browse Courses</h2>
              </div>

              <div className="filters-row">
                <div className="search-box">
                  <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <input 
                    type="text" 
                    placeholder="Search courses, instructors..." 
                    value={enrollSearchQuery}
                    onChange={(e) => setEnrollSearchQuery(e.target.value)}
                  />
                </div>
                <select 
                  className="filter-dropdown"
                  value={enrollCategory}
                  onChange={(e) => setEnrollCategory(e.target.value)}
                >
                  <option value="All">Category: All</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Design">Design</option>
                  <option value="Mobile Development">Mobile Development</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="DevOps">DevOps</option>
                </select>
                <select 
                  className="filter-dropdown"
                  value={enrollDifficulty}
                  onChange={(e) => setEnrollDifficulty(e.target.value)}
                >
                  <option value="All">Difficulty: All</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <select 
                  className="filter-dropdown"
                  value={enrollPrice}
                  onChange={(e) => setEnrollPrice(e.target.value)}
                >
                  <option value="All">Price: All</option>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
                <button 
                  className="reset-filters-btn"
                  onClick={handleResetEnrollFilters}
                >
                  Reset Filters
                </button>
              </div>

              {filteredCatalogCourses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">🔍</div>
                  <h3 className="empty-state__title">No courses found</h3>
                  <p className="empty-state__text">Try adjusting your filters or search query</p>
                  <button 
                    className="empty-state__cta"
                    onClick={handleResetEnrollFilters}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="courses-grid">
                  {filteredCatalogCourses.map(course => (
                    <div 
                      key={course.id} 
                      className="catalog-course-card"
                      onClick={() => setSelectedCourse(course)}
                    >
                      <div className="course-thumbnail">
                        <img src={course.thumbnail} alt={course.title} />
                        {course.price === 0 && (
                          <span className="badge-free">FREE</span>
                        )}
                      </div>
                      <div className="course-content">
                        <div className="course-tags">
                          <span className="tag-category">{course.category}</span>
                          <span className="tag-difficulty">{course.difficulty}</span>
                        </div>
                        <h3>{course.title}</h3>
                        <p className="course-instructor">by {course.instructor}</p>
                        <p className="course-description">{course.description}</p>
                        <div className="course-meta">
                          <span className="meta-item">
                            ⭐ {course.rating}
                          </span>
                          <span className="meta-item">
                            👥 {course.students}
                          </span>
                          <span className="meta-item">
                            📚 {course.lessons} lessons
                          </span>
                        </div>
                        <div className="course-footer">
                          <span className="course-price">
                            {course.price === 0 ? 'Free' : `$${course.price}`}
                          </span>
                          {isEnrolled(course.id) ? (
                            <span className="enrolled-badge">✓ Enrolled</span>
                          ) : (
                            <button 
                              className="enroll-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEnroll(course);
                              }}
                            >
                              Enroll Now
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Course Detail Modal */}
              {selectedCourse && (
                <div className="course-modal" onClick={() => setSelectedCourse(null)}>
                  <div className="course-modal__content" onClick={(e) => e.stopPropagation()}>
                    <button className="modal-close" onClick={() => setSelectedCourse(null)}>×</button>
                    <img src={selectedCourse.thumbnail} alt={selectedCourse.title} className="modal-image" />
                    <h2>{selectedCourse.title}</h2>
                    <p className="modal-instructor">by {selectedCourse.instructor}</p>
                    <p className="modal-description">{selectedCourse.description}</p>
                    <div className="modal-details">
                      <div className="detail-item">
                        <strong>Category:</strong> {selectedCourse.category}
                      </div>
                      <div className="detail-item">
                        <strong>Difficulty:</strong> {selectedCourse.difficulty}
                      </div>
                      <div className="detail-item">
                        <strong>Duration:</strong> {selectedCourse.duration}
                      </div>
                      <div className="detail-item">
                        <strong>Lessons:</strong> {selectedCourse.lessons}
                      </div>
                      <div className="detail-item">
                        <strong>Students:</strong> {selectedCourse.students.toLocaleString()}
                      </div>
                      <div className="detail-item">
                        <strong>Rating:</strong> ⭐ {selectedCourse.rating}
                      </div>
                      <div className="detail-item">
                        <strong>Price:</strong> {selectedCourse.price === 0 ? 'Free' : `$${selectedCourse.price}`}
                      </div>
                    </div>
                    <div className="modal-actions">
                      {isEnrolled(selectedCourse.id) ? (
                        <button className="modal-btn modal-btn--enrolled" disabled>
                          ✓ Already Enrolled
                        </button>
                      ) : (
                        <button 
                          className="modal-btn modal-btn--primary"
                          onClick={() => handleEnroll(selectedCourse)}
                        >
                          Enroll Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const validateField = (name, value) => {
    switch(name) {
      case 'title':
        return !value || value.length < 5 || value.length > 100 ? 'Title must be between 5 and 100 characters' : '';
      case 'description':
        return !value || value.length < 20 || value.length > 500 ? 'Description must be between 20 and 500 characters' : '';
      case 'duration':
        return !value || value.length < 3 || value.length > 50 ? 'Duration must be between 3 and 50 characters' : '';
      case 'lessons':
        return !value || value < 1 || value > 200 ? 'Lessons must be between 1 and 200' : '';
      case 'price':
        return value === null || value === '' || value < 0 || value > 10000 ? 'Price must be between 0 and 10000' : '';
      default:
        return '';
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setFormErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateForm = (formData) => {
    const errors = {};
    const title = formData.get('title');
    const description = formData.get('description');
    const duration = formData.get('duration');
    const lessons = formData.get('lessons');
    const price = formData.get('price');

    const titleError = validateField('title', title);
    const descError = validateField('description', description);
    const durationError = validateField('duration', duration);
    const lessonsError = validateField('lessons', lessons);
    const priceError = validateField('price', price);

    if (titleError) errors.title = titleError;
    if (descError) errors.description = descError;
    if (durationError) errors.duration = durationError;
    if (lessonsError) errors.lessons = lessonsError;
    if (priceError) errors.price = priceError;

    return errors;
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setFormTouched({});
    const newCourse = {
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      difficulty: formData.get('difficulty'),
      duration: formData.get('duration'),
      lessons: parseInt(formData.get('lessons')),
      price: parseInt(formData.get('price')),
      status: formData.get('status'),
      thumbnail: formData.get('thumbnail') || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&h=360&fit=crop"
    };
    try {
      const created = await coursesAPI.create(newCourse);
      setCourses(prev => [...prev, created]);
      setShowCreateModal(false);
      alert('Course created successfully!');
    } catch {
      alert('Failed to create course');
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setFormTouched({});
    const updatedCourse = {
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      difficulty: formData.get('difficulty'),
      duration: formData.get('duration'),
      lessons: parseInt(formData.get('lessons')),
      price: parseInt(formData.get('price')),
      status: formData.get('status'),
      thumbnail: formData.get('thumbnail') || editingCourse.thumbnail
    };
    try {
      const updated = await coursesAPI.update(editingCourse.id, updatedCourse);
      setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
      setEditingCourse(null);
      alert('Course updated successfully!');
    } catch {
      alert('Failed to update course');
    }
  };
  const handleDeleteCourse = async () => {
    try {
      await coursesAPI.delete(deletingCourse.id);
      setCourses(prev => prev.filter(c => c.id !== deletingCourse.id));
      setDeleteingCourse(null);
      alert('Course deleted successfully!');
    } catch {
      alert('Failed to delete course');
    }
  };

  const stats = {
    totalCourses: courses.length,
    published: courses.filter(c => c.status === 'Published').length,
    draft: courses.filter(c => c.status === 'Draft').length,
    totalStudents: courses.reduce((sum, c) => sum + (c.students || 0), 0),
  };

  return (
    <div className="course-hub course-hub--instructor">
      <div className="course-hub__header">
        <h1 className="course-hub__title">Course Management</h1>
        <p className="course-hub__subtitle">
          Create, manage, and track your courses
        </p>
      </div>

      <div className="instructor-stats">
        <div className="stat-card">
          <div className="stat-value">{stats.totalCourses}</div>
          <div className="stat-label">Total Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.published}</div>
          <div className="stat-label">Published</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.draft}</div>
          <div className="stat-label">Draft</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalStudents}</div>
          <div className="stat-label">Total Students</div>
        </div>
      </div>

      <div className="instructor-controls">
        <div className="section-header">
          <h2>My Courses</h2>
          <button 
            className="create-course-btn"
            onClick={() => setShowCreateModal(true)}
          >
            + Create New Course
          </button>
        </div>

        <div className="filters-row">
          <div className="search-box">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input 
              type="text" 
              placeholder="Search courses..." 
              value={instructorSearch}
              onChange={(e) => setInstructorSearch(e.target.value)}
            />
          </div>
          <select 
            className="filter-dropdown"
            value={instructorCategory}
            onChange={(e) => setInstructorCategory(e.target.value)}
          >
            <option value="All">Category: All</option>
            <option value="Web Development">Web Development</option>
            <option value="Data Science">Data Science</option>
            <option value="Design">Design</option>
            <option value="Mobile Development">Mobile Development</option>
            <option value="Machine Learning">Machine Learning</option>
            <option value="DevOps">DevOps</option>
          </select>
          <select 
            className="filter-dropdown"
            value={instructorStatus}
            onChange={(e) => setInstructorStatus(e.target.value)}
          >
            <option value="All">Status: All</option>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {filteredCourses.length === 0 && courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📝</div>
          <h3 className="empty-state__title">No courses yet</h3>
          <p className="empty-state__text">Start creating your first course to share knowledge</p>
          <button 
            className="empty-state__cta"
            onClick={() => setShowCreateModal(true)}
          >
            Create Your First Course
          </button>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🔍</div>
          <h3 className="empty-state__title">No courses found</h3>
          <p className="empty-state__text">Try adjusting your filters or search query</p>
        </div>
      ) : (
        <div className="instructor-courses-grid">
          {filteredCourses.map(course => (
            <div key={course.id} className="instructor-course-card">
              <div className="course-thumbnail">
                <img src={course.thumbnail} alt={course.title} />
                <span className={`status-badge status-${course.status.toLowerCase()}`}>
                  {course.status}
                </span>
              </div>
              <div className="course-content">
                <h3>{course.title}</h3>
                <p className="course-category">{course.category}</p>
                <p className="course-description">{course.description}</p>
                <div className="course-meta">
                  <span className="meta-item">
                    👥 {course.students || 0} students
                  </span>
                  <span className="meta-item">
                    📚 {course.lessons} lessons
                  </span>
                  <span className="meta-item">
                    {course.price === 0 ? 'Free' : `$${course.price}`}
                  </span>
                </div>
                <div className="course-actions">
                  <button 
                    className="action-btn action-btn--edit"
                    onClick={() => setEditingCourse(course)}
                  >
                    Edit
                  </button>
                  <button 
                    className="action-btn action-btn--delete"
                    onClick={() => setDeleteingCourse(course)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="course-modal" onClick={() => setShowCreateModal(false)}>
          <div className="course-modal__content course-modal__content--form" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            <h2>Create New Course</h2>
            <form onSubmit={handleCreateCourse} className="course-form">
              <div className="form-group">
                <label>Title * (5-100 characters)</label>
                <input 
                  type="text" 
                  name="title" 
                  minLength="5" 
                  maxLength="100" 
                  className={formTouched.title ? (formErrors.title ? 'input-error' : 'input-valid') : ''}
                  onChange={handleFieldChange}
                  required 
                />
                {formErrors.title && <span className="error-message">{formErrors.title}</span>}
              </div>
              <div className="form-group">
                <label>Description * (20-500 characters)</label>
                <textarea 
                  name="description" 
                  rows="3" 
                  minLength="20" 
                  maxLength="500" 
                  className={formTouched.description ? (formErrors.description ? 'input-error' : 'input-valid') : ''}
                  onChange={handleFieldChange}
                  required
                ></textarea>
                {formErrors.description && <span className="error-message">{formErrors.description}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select name="category" required>
                    <option value="">Select...</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Design">Design</option>
                    <option value="Mobile Development">Mobile Development</option>
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="DevOps">DevOps</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty *</label>
                  <select name="difficulty" required>
                    <option value="">Select...</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration * (3-50 characters)</label>
                  <input 
                    type="text" 
                    name="duration" 
                    placeholder="e.g. 8 weeks" 
                    minLength="3" 
                    maxLength="50" 
                    className={formTouched.duration ? (formErrors.duration ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.duration && <span className="error-message">{formErrors.duration}</span>}
                </div>
                <div className="form-group">
                  <label>Lessons * (1-200)</label>
                  <input 
                    type="number" 
                    name="lessons" 
                    min="1" 
                    max="200" 
                    className={formTouched.lessons ? (formErrors.lessons ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.lessons && <span className="error-message">{formErrors.lessons}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) * (0-10000)</label>
                  <input 
                    type="number" 
                    name="price" 
                    min="0" 
                    max="10000" 
                    className={formTouched.price ? (formErrors.price ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select name="status" required>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input type="url" name="thumbnail" placeholder="https://..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn--secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn modal-btn--primary">
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingCourse && (
        <div className="course-modal" onClick={() => setEditingCourse(null)}>
          <div className="course-modal__content course-modal__content--form" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setEditingCourse(null)}>×</button>
            <h2>Edit Course</h2>
            <form onSubmit={handleUpdateCourse} className="course-form">
              <div className="form-group">
                <label>Title * (5-100 characters)</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={editingCourse.title} 
                  minLength="5" 
                  maxLength="100" 
                  className={formTouched.title ? (formErrors.title ? 'input-error' : 'input-valid') : ''}
                  onChange={handleFieldChange}
                  required 
                />
                {formErrors.title && <span className="error-message">{formErrors.title}</span>}
              </div>
              <div className="form-group">
                <label>Description * (20-500 characters)</label>
                <textarea 
                  name="description" 
                  rows="3" 
                  defaultValue={editingCourse.description} 
                  minLength="20" 
                  maxLength="500" 
                  className={formTouched.description ? (formErrors.description ? 'input-error' : 'input-valid') : ''}
                  onChange={handleFieldChange}
                  required
                ></textarea>
                {formErrors.description && <span className="error-message">{formErrors.description}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select name="category" defaultValue={editingCourse.category} required>
                    <option value="">Select...</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Design">Design</option>
                    <option value="Mobile Development">Mobile Development</option>
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="DevOps">DevOps</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Difficulty *</label>
                  <select name="difficulty" defaultValue={editingCourse.difficulty} required>
                    <option value="">Select...</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration * (3-50 characters)</label>
                  <input 
                    type="text" 
                    name="duration" 
                    defaultValue={editingCourse.duration} 
                    minLength="3" 
                    maxLength="50" 
                    className={formTouched.duration ? (formErrors.duration ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.duration && <span className="error-message">{formErrors.duration}</span>}
                </div>
                <div className="form-group">
                  <label>Lessons * (1-200)</label>
                  <input 
                    type="number" 
                    name="lessons" 
                    min="1" 
                    max="200" 
                    defaultValue={editingCourse.lessons} 
                    className={formTouched.lessons ? (formErrors.lessons ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.lessons && <span className="error-message">{formErrors.lessons}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) * (0-10000)</label>
                  <input 
                    type="number" 
                    name="price" 
                    min="0" 
                    max="10000" 
                    defaultValue={editingCourse.price} 
                    className={formTouched.price ? (formErrors.price ? 'input-error' : 'input-valid') : ''}
                    onChange={handleFieldChange}
                    required 
                  />
                  {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select name="status" defaultValue={editingCourse.status} required>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input type="url" name="thumbnail" defaultValue={editingCourse.thumbnail} />
              </div>
              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn--secondary" onClick={() => setEditingCourse(null)}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn modal-btn--primary">
                  Update Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCourse && (
        <div className="course-modal" onClick={() => setDeleteingCourse(null)}>
          <div className="course-modal__content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setDeleteingCourse(null)}>×</button>
            <h2>Delete Course</h2>
            <p className="modal-description">
              Are you sure you want to delete "{deletingCourse.title}"? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button 
                className="modal-btn modal-btn--secondary" 
                onClick={() => setDeleteingCourse(null)}
              >
                Cancel
              </button>
              <button 
                className="modal-btn modal-btn--danger" 
                onClick={handleDeleteCourse}
              >
                Delete Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursesPage;

