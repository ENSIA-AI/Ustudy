import { useState, useEffect, useCallback, useMemo } from 'react';
import { coursesAPI } from '../services/api';
import CourseCard from '../components/CourseCard';
import CourseForm from '../components/CourseForm';
import Dialog from '../components/Dialog';
import ConfirmationModal from '../components/ConfirmationModal';
import CourseViewModal from '../components/CourseViewModal';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { calculateInstructorAnalytics } from '../utils/analytics';
import '../styles/dashboard.css';

const EMPTY_COURSE = {
  title: '',
  description: '',
  category: '',
  difficulty: '',
  duration: '',
  price: 0,
  lessons: 1,
  thumbnail: '',
  status: 'Published'
};

export default function InstructorDashboard() {
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showView, setShowView] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_COURSE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ category: '', difficulty: '', price: '' });

  const engagementRate = analytics && analytics.totalViews > 0
    ? ((analytics.totalStudents / analytics.totalViews) * 100).toFixed(1)
    : 0;

  const avgStudentsPerCourse = analytics && analytics.totalCourses > 0
    ? Math.round(analytics.totalStudents / analytics.totalCourses)
    : 0;

  const growthIndicator = analytics && analytics.courses && analytics.courses.length > 0
    ? (
        analytics.courses.reduce((sum, course) => sum + Number(course.engagement || 0), 0) /
        analytics.courses.length
      ).toFixed(1)
    : 0;

  const loadCourses = useCallback(async () => {
    try {
      setError('');
      const coursesData = await coursesAPI.getAllCourses();
      setCourses(coursesData.courses || []);
    } catch (err) {
      setError(err.message || 'Failed to load courses');
      setCourses([]);
    }
  }, []);

  const updateAnalytics = useCallback((coursesList) => {
    const calculatedAnalytics = calculateInstructorAnalytics(coursesList);
    setAnalytics(calculatedAnalytics);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await loadCourses();
      setLoading(false);
    };
    loadData();
  }, [loadCourses]);

  useEffect(() => {
    updateAnalytics(courses);
  }, [courses, updateAnalytics]);

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = !searchQuery || 
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = !filters.category || course.category === filters.category;
      const matchesDifficulty = !filters.difficulty || course.difficulty === filters.difficulty;
      const matchesPrice = !filters.price || 
        (filters.price === 'Free' && course.price === 0) ||
        (filters.price === 'Paid' && course.price > 0);

      return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
    });
  }, [courses, searchQuery, filters]);

  const handleCreate = async () => {
    try {
      setError('');
      await coursesAPI.create(formData);
      await loadCourses();
      setShowCreate(false);
      setFormData({ ...EMPTY_COURSE });
      showSuccess('Course created successfully!');
    } catch (err) {
      const errorMsg = err.message || 'Failed to create course';
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  const handleUpdate = async () => {
    try {
      setError('');
      await coursesAPI.update(selectedCourse._id || selectedCourse.id, formData);
      await loadCourses();
      setShowEdit(false);
      setSelectedCourse(null);
      setFormData({ ...EMPTY_COURSE });
      showSuccess('Course updated successfully!');
    } catch (err) {
      const errorMsg = err.message || 'Failed to update course';
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  const handleDelete = async () => {
    try {
      setError('');
      await coursesAPI.delete(selectedCourse._id || selectedCourse.id);
      await loadCourses();
      setShowDelete(false);
      setSelectedCourse(null);
      showSuccess('Course deleted successfully!');
    } catch (err) {
      const errorMsg = err.message || 'Failed to delete course';
      setError(errorMsg);
      showError(errorMsg);
    }
  };

  const openEdit = (course) => {
    setSelectedCourse(course);
    setFormData({
      title: course.title || '',
      description: course.description || '',
      category: course.category || '',
      difficulty: course.difficulty || '',
      duration: course.duration || '',
      price: course.price || 0,
      lessons: course.lessons || 1,
      thumbnail: course.thumbnail || '',
      status: course.status || 'Published'
    });
    setShowEdit(true);
  };

  const openDelete = (course) => {
    setSelectedCourse(course);
    setShowDelete(true);
  };

  const openView = (course) => {
    setSelectedCourse(course);
    setShowView(true);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <h1>Course Management</h1>
            <p>Create, manage, and track your courses</p>
          </div>
        </header>

        <div className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            Courses
          </button>
          <button
            className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {activeTab === 'courses' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>My Courses</h2>
              <button
                className="primary-button"
                onClick={() => setShowCreate(true)}
              >
                + Add Course
              </button>
            </div>

            <div className="search-filters-section">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <FilterBar filters={filters} onFilterChange={setFilters} />
            </div>

            {filteredCourses.length === 0 ? (
              <div className="empty-state">
                <p>{courses.length === 0 ? "You haven't created any courses yet." : "No courses match your search."}</p>
                {courses.length === 0 && (
                  <button
                    className="primary-button"
                    onClick={() => setShowCreate(true)}
                  >
                    Create Your First Course
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="courses-grid">
                  {filteredCourses.map((course) => (
                    <div key={course._id || course.id} className="course-card-wrapper">
                      <CourseCard
                        course={course}
                        onView={() => openView(course)}
                        onEdit={() => openEdit(course)}
                        onDelete={() => openDelete(course)}
                      />
                    </div>
                  ))}
                </div>
                <div className="results-count">
                  Showing {filteredCourses.length} of {courses.length} courses
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>Course Analytics</h2>
            </div>

            {analytics ? (
              <div className="analytics-section">
                <div className="analytics-grid">
                  <div className="analytics-card">
                    <div className="analytics-value">{analytics.totalCourses}</div>
                    <div className="analytics-label">Total Courses</div>
                  </div>
                  <div className="analytics-card analytics-card--cyan">
                    <div className="analytics-value">{analytics.totalStudents}</div>
                    <div className="analytics-label">Total Students</div>
                  </div>
                  <div className="analytics-card analytics-card--green">
                    <div className="analytics-value">{analytics.totalViews}</div>
                    <div className="analytics-label">Total Views</div>
                  </div>
                  <div className="analytics-card analytics-card--emerald">
                    <div className="analytics-value">{avgStudentsPerCourse}</div>
                    <div className="analytics-label">Avg Students / Course</div>
                  </div>
                  <div className="analytics-card analytics-card--purple">
                    <div className="analytics-value">{engagementRate}%</div>
                    <div className="analytics-label">Engagement Rate</div>
                    <span className="growth-pill">Growth +{growthIndicator}%</span>
                  </div>
                </div>

                <div className="analytics-legend">
                  <div className="legend-item">
                    <span className="activity-dot activity-dot--green" />
                    <span>New enrollments</span>
                  </div>
                  <div className="legend-item">
                    <span className="activity-dot activity-dot--blue" />
                    <span>Course views</span>
                  </div>
                  <div className="legend-item">
                    <span className="activity-dot activity-dot--purple" />
                    <span>Engagement spikes</span>
                  </div>
                </div>

                {analytics.courses && analytics.courses.length > 0 && (
                  <div className="course-stats">
                    <h3>Course Performance</h3>
                    {analytics.courses.map((course) => (
                      <div key={course.id} className="course-stat-item">
                        <div className="course-stat-header">
                          <span className="course-stat-title">{course.title}</span>
                          <span className="course-stat-engagement">{course.engagement}% engagement</span>
                        </div>
                        <div className="stat-bars">
                          <div className="stat-bar">
                            <div className="stat-bar-label">Enrolled: {course.enrolled}</div>
                            <div className="stat-bar-fill" style={{ width: `${Math.min((course.enrolled / 100) * 100, 100)}%` }}></div>
                          </div>
                          <div className="stat-bar">
                            <div className="stat-bar-label">Views: {course.views}</div>
                            <div className="stat-bar-fill" style={{ width: `${Math.min((course.views / 500) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <p>No analytics data available yet.</p>
              </div>
            )}
          </div>
        )}

        {showCreate && (
          <Dialog title="Create Course" onClose={() => {
            setShowCreate(false);
            setFormData({ ...EMPTY_COURSE });
          }}>
            <CourseForm
              course={formData}
              onChange={setFormData}
              onSubmit={handleCreate}
              onCancel={() => {
                setShowCreate(false);
                setFormData({ ...EMPTY_COURSE });
              }}
              existingCourses={courses}
            />
          </Dialog>
        )}

        {showEdit && (
          <Dialog title="Edit Course" onClose={() => {
            setShowEdit(false);
            setSelectedCourse(null);
            setFormData({ ...EMPTY_COURSE });
          }}>
            <CourseForm
              course={formData}
              onChange={setFormData}
              onSubmit={handleUpdate}
              onCancel={() => {
                setShowEdit(false);
                setSelectedCourse(null);
                setFormData({ ...EMPTY_COURSE });
              }}
              isEditing
              existingCourses={courses}
            />
          </Dialog>
        )}

        {showDelete && selectedCourse && (
          <ConfirmationModal
            title="Delete Course"
            message={`Are you sure you want to delete "${selectedCourse.title}"? This action cannot be undone.`}
            confirmLabel="Delete"
            cancelLabel="Cancel"
            onConfirm={handleDelete}
            onCancel={() => {
              setShowDelete(false);
              setSelectedCourse(null);
            }}
            isDanger={true}
          />
        )}

        {showView && selectedCourse && (
          <CourseViewModal
            course={selectedCourse}
            onClose={() => {
              setShowView(false);
              setSelectedCourse(null);
            }}
          />
        )}
      </div>
    </>
  );
}
