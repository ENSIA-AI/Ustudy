import { useState, useEffect } from "react";
import { USER_TYPE } from "../../userConfig";
import "../../styles/courses/courses.css";

const SAMPLE_COURSES = [
  {
    id: 1,
    title: "Full-Stack Web Development Bootcamp",
    instructor: "Sarah Johnson",
    category: "Web Development",
    difficulty: "Intermediate",
    price: 0,
    rating: 4.8,
    students: 2341,
    lessons: 48,
    duration: "16 weeks",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=640&h=360&fit=crop",
    description: "Master modern web development with React, Node.js, and MongoDB. Build real-world projects.",
  },
  {
    id: 2,
    title: "UI/UX Design Fundamentals",
    instructor: "Michael Chen",
    category: "Design",
    difficulty: "Beginner",
    price: 0,
    rating: 4.7,
    students: 1890,
    lessons: 32,
    duration: "8 weeks",
    thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&h=360&fit=crop",
    description: "Learn design principles, user research, prototyping, and create stunning user interfaces.",
  },
  {
    id: 3,
    title: "Advanced Machine Learning with PyTorch",
    instructor: "Dr. Emily Rodriguez",
    category: "Machine Learning",
    difficulty: "Advanced",
    price: 99,
    rating: 4.9,
    students: 1247,
    lessons: 56,
    duration: "12 weeks",
    thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&h=360&fit=crop",
    description: "Deep dive into neural networks, computer vision and NLP using PyTorch framework.",
  },
  {
    id: 4,
    title: "Python for Data Science",
    instructor: "David Kim",
    category: "Data Science",
    difficulty: "Beginner",
    price: 49,
    rating: 4.7,
    students: 3200,
    lessons: 40,
    duration: "10 weeks",
    thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=640&h=360&fit=crop",
    description: "Master Python programming and data analysis with pandas, NumPy, and Matplotlib.",
  },
  {
    id: 5,
    title: "Mobile App Development with Flutter",
    instructor: "Lisa Wang",
    category: "Mobile Development",
    difficulty: "Intermediate",
    price: 79,
    rating: 4.6,
    students: 1567,
    lessons: 44,
    duration: "14 weeks",
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=640&h=360&fit=crop",
    description: "Build beautiful cross-platform mobile apps with Flutter and Dart programming.",
  },
  {
    id: 6,
    title: "DevOps and Cloud Computing",
    instructor: "James Taylor",
    category: "DevOps",
    difficulty: "Advanced",
    price: 0,
    rating: 4.8,
    students: 987,
    lessons: 36,
    duration: "12 weeks",
    thumbnail: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=640&h=360&fit=crop",
    description: "Master Docker, Kubernetes, AWS, CI/CD pipelines and modern DevOps practices.",
  },
];

export function CoursesPage() {
  const [activeTab, setActiveTab] = useState("my-courses");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [instructorCourses, setInstructorCourses] = useState([]);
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
    const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');
    setEnrolledCourses(enrolled);
    
    const instructor = JSON.parse(localStorage.getItem('instructorCourses') || '[]');
    setInstructorCourses(instructor);
  }, []);

  const getAllAvailableCourses = () => {
    const publishedInstructorCourses = instructorCourses.filter(c => c.status === 'Published');
    return [...SAMPLE_COURSES, ...publishedInstructorCourses];
  };

  const filteredEnrolledCourses = enrolledCourses.filter(course => {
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

  const allAvailableCourses = getAllAvailableCourses();
  const filteredCatalogCourses = allAvailableCourses.filter(course => {
    const matchesSearch = enrollSearchQuery === "" || 
      course.title.toLowerCase().includes(enrollSearchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(enrollSearchQuery.toLowerCase()) ||
      (course.instructor && course.instructor.toLowerCase().includes(enrollSearchQuery.toLowerCase()));
    
    const matchesCategory = enrollCategory === "All" || course.category === enrollCategory;
    const matchesDifficulty = enrollDifficulty === "All" || course.difficulty === enrollDifficulty;
    const matchesPrice = enrollPrice === "All" ||
      (enrollPrice === "Free" && course.price === 0) ||
      (enrollPrice === "Paid" && course.price > 0);
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
  });

  const filteredInstructorCourses = instructorCourses.filter(course => {
    const matchesSearch = instructorSearch === "" || 
      course.title.toLowerCase().includes(instructorSearch.toLowerCase()) ||
      course.description.toLowerCase().includes(instructorSearch.toLowerCase());
    
    const matchesCategory = instructorCategory === "All" || course.category === instructorCategory;
    const matchesStatus = instructorStatus === "All" || course.status === instructorStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleEnroll = (course) => {
    const newEnrolledCourse = {
      ...course,
      progress: 0,
      enrolledAt: new Date().toISOString()
    };
    const updated = [...enrolledCourses, newEnrolledCourse];
    setEnrolledCourses(updated);
    localStorage.setItem('enrolledCourses', JSON.stringify(updated));
    
    if (course.id <= 6) {
      const courseIndex = SAMPLE_COURSES.findIndex(c => c.id === course.id);
      if (courseIndex !== -1) {
        SAMPLE_COURSES[courseIndex].students += 1;
      }
    } else {
      const updatedInstructorCourses = instructorCourses.map(c => 
        c.id === course.id ? { ...c, students: (c.students || 0) + 1 } : c
      );
      setInstructorCourses(updatedInstructorCourses);
      localStorage.setItem('instructorCourses', JSON.stringify(updatedInstructorCourses));
    }
    
    setSelectedCourse(null);
  };

  const handleUnenroll = (courseId) => {
    if (window.confirm('Are you sure you want to unenroll from this course?')) {
      const updated = enrolledCourses.filter(c => c.id !== courseId);
      setEnrolledCourses(updated);
      localStorage.setItem('enrolledCourses', JSON.stringify(updated));
      
      if (courseId <= 6) {
        const courseIndex = SAMPLE_COURSES.findIndex(c => c.id === courseId);
        if (courseIndex !== -1 && SAMPLE_COURSES[courseIndex].students > 0) {
          SAMPLE_COURSES[courseIndex].students -= 1;
        }
      } else {
        const updatedInstructorCourses = instructorCourses.map(c => 
          c.id === courseId && c.students > 0 ? { ...c, students: c.students - 1 } : c
        );
        setInstructorCourses(updatedInstructorCourses);
        localStorage.setItem('instructorCourses', JSON.stringify(updatedInstructorCourses));
      }
    }
  };

  const isEnrolled = (courseId) => {
    return enrolledCourses.some(c => c.id === courseId);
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

  const handleCreateCourse = (e) => {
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
      id: Date.now(),
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      difficulty: formData.get('difficulty'),
      duration: formData.get('duration'),
      lessons: parseInt(formData.get('lessons')),
      price: parseInt(formData.get('price')),
      status: formData.get('status'),
      students: 0,
      rating: 0,
      instructor: 'Instructor',
      thumbnail: formData.get('thumbnail') || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&h=360&fit=crop",
      createdAt: new Date().toISOString(),
    };
    
    const updated = [...instructorCourses, newCourse];
    setInstructorCourses(updated);
    localStorage.setItem('instructorCourses', JSON.stringify(updated));
    setShowCreateModal(false);
    alert('Course created successfully!');
  };

  const handleUpdateCourse = (e) => {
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
      ...editingCourse,
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
      difficulty: formData.get('difficulty'),
      duration: formData.get('duration'),
      lessons: parseInt(formData.get('lessons')),
      price: parseInt(formData.get('price')),
      status: formData.get('status'),
      thumbnail: formData.get('thumbnail') || editingCourse.thumbnail,
      updatedAt: new Date().toISOString(),
    };
    
    const updated = instructorCourses.map(c => c.id === updatedCourse.id ? updatedCourse : c);
    setInstructorCourses(updated);
    localStorage.setItem('instructorCourses', JSON.stringify(updated));
    setEditingCourse(null);
    alert('Course updated successfully!');
  };
  const handleDeleteCourse = () => {
    const updated = instructorCourses.filter(c => c.id !== deletingCourse.id);
    setInstructorCourses(updated);
    localStorage.setItem('instructorCourses', JSON.stringify(updated));
    setDeleteingCourse(null);
    alert('Course deleted successfully!');
  };

  const stats = {
    totalCourses: instructorCourses.length,
    published: instructorCourses.filter(c => c.status === 'Published').length,
    draft: instructorCourses.filter(c => c.status === 'Draft').length,
    totalStudents: instructorCourses.reduce((sum, c) => sum + (c.students || 0), 0),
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

      {filteredInstructorCourses.length === 0 && instructorCourses.length === 0 ? (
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
      ) : filteredInstructorCourses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🔍</div>
          <h3 className="empty-state__title">No courses found</h3>
          <p className="empty-state__text">Try adjusting your filters or search query</p>
        </div>
      ) : (
        <div className="instructor-courses-grid">
          {filteredInstructorCourses.map(course => (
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

      {/* Create Course Modal */}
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

      {/* Edit Course Modal */}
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

      {/* Delete Confirmation Modal */}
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

