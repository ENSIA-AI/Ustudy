import { useState, useEffect, useCallback, useMemo } from 'react';
import { coursesAPI } from '../services/api';
import CourseCard from '../components/CourseCard';
import ConfirmationModal from '../components/ConfirmationModal';
import CourseViewModal from '../components/CourseViewModal';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';
import '../styles/dashboard.css';

const getCourseId = (course) => course?._id || course?.id;

export default function StudentDashboard() {
  const { toasts, showSuccess, showError, removeToast } = useToast();

  const [activeTab, setActiveTab] = useState('my-courses');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [myCourses, setMyCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);

  const [enrolling, setEnrolling] = useState(null);
  const [unenrolling, setUnenrolling] = useState(null);
  const [showUnenrollConfirm, setShowUnenrollConfirm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [courseToUnenroll, setCourseToUnenroll] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ category: '', difficulty: '', price: '' });

  const loadEnrolledCourses = useCallback(async () => {
    try {
      setError('');
      const myData = await coursesAPI.getEnrolledCourses();
      setMyCourses(myData.courses || []);
    } catch (err) {
      setError(err.message || 'Failed to load courses');
      setMyCourses([]);
    }
  }, []);

  const loadAvailableCourses = useCallback(async () => {
    try {
      setError('');
      const availableData = await coursesAPI.getAvailableCourses();
      setAvailableCourses(availableData.courses || []);
    } catch (err) {
      setError(err.message || 'Failed to load available courses');
      setAvailableCourses([]);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await loadEnrolledCourses();
      setLoading(false);
    };
    loadData();
  }, [loadEnrolledCourses]);

  useEffect(() => {
    if (activeTab === 'enroll') {
      loadAvailableCourses();
    }
  }, [activeTab, loadAvailableCourses]);

  const enrolledIds = useMemo(
    () => new Set(myCourses.map((course) => getCourseId(course))),
    [myCourses],
  );

  const filteredMyCourses = useMemo(() => {
    return myCourses.filter(course => {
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
  }, [myCourses, searchQuery, filters]);

  const filteredAvailableCourses = useMemo(() => {
    return availableCourses
      .filter((course) => !enrolledIds.has(getCourseId(course)))
      .filter((course) => {
        const matchesSearch =
          !searchQuery ||
          course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.category.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = !filters.category || course.category === filters.category;
        const matchesDifficulty = !filters.difficulty || course.difficulty === filters.difficulty;
        const matchesPrice =
          !filters.price ||
          (filters.price === 'Free' && course.price === 0) ||
          (filters.price === 'Paid' && course.price > 0);

        return matchesSearch && matchesCategory && matchesDifficulty && matchesPrice;
      });
  }, [availableCourses, enrolledIds, searchQuery, filters]);

  const handleEnroll = async (courseId) => {
    try {
      setEnrolling(courseId);
      await coursesAPI.enroll(courseId);
      await Promise.all([loadEnrolledCourses(), loadAvailableCourses()]);
      showSuccess('Successfully enrolled in course!');
    } catch (err) {
      const errorMsg = err.message || 'Failed to enroll';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setEnrolling(null);
    }
  };

  const handleUnenroll = async () => {
    if (!courseToUnenroll) return;
    try {
      setUnenrolling(courseToUnenroll);
      await coursesAPI.unenroll(courseToUnenroll);
      await Promise.all([loadEnrolledCourses(), loadAvailableCourses()]);
      setShowUnenrollConfirm(false);
      setCourseToUnenroll(null);
      showSuccess('Successfully unenrolled from course!');
    } catch (err) {
      const errorMsg = err.message || 'Failed to unenroll';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setUnenrolling(null);
    }
  };

  const openUnenrollConfirm = (courseId) => {
    setCourseToUnenroll(courseId);
    setShowUnenrollConfirm(true);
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
            <h1>Course Hub</h1>
            <p>Discover, enroll, and manage your learning journey</p>
          </div>
        </header>

        <div className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'my-courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-courses')}
          >
            My Courses
          </button>
          <button
            className={`tab-button ${activeTab === 'enroll' ? 'active' : ''}`}
            onClick={() => setActiveTab('enroll')}
          >
            Enroll
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {activeTab === 'my-courses' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>My Enrolled Courses</h2>
            </div>

            <div className="search-filters-section">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <FilterBar filters={filters} onFilterChange={setFilters} />
            </div>

            {filteredMyCourses.length === 0 ? (
              <div className="empty-state">
                <p>{myCourses.length === 0 ? "You're not enrolled in any courses yet." : "No courses match your search."}</p>
                {myCourses.length === 0 && (
                  <button
                    className="primary-button"
                    onClick={() => setActiveTab('enroll')}
                  >
                    Browse Available Courses
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="courses-grid">
                  {filteredMyCourses.map((course) => (
                    <div key={getCourseId(course)} className="course-card-wrapper">
                      <CourseCard
                        course={course}
                        onView={() => openView(course)}
                        showActions={false}
                      />
                      <div className="course-actions">
                        <button
                          className="secondary-button"
                          onClick={() => openView(course)}
                        >
                          View
                        </button>
                        <button
                          className="secondary-button"
                          onClick={() => openUnenrollConfirm(getCourseId(course))}
                          disabled={unenrolling === getCourseId(course)}
                        >
                          {unenrolling === getCourseId(course) ? 'Unenrolling...' : 'Unenroll'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="results-count">
                  Showing {filteredMyCourses.length} of {myCourses.length} courses
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'enroll' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>Available Courses</h2>
            </div>

            <div className="search-filters-section">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <FilterBar filters={filters} onFilterChange={setFilters} />
            </div>

            {filteredAvailableCourses.length === 0 ? (
              <div className="empty-state">
                <p>No courses available to enroll in.</p>
              </div>
            ) : (
              <>
                <div className="courses-grid">
                  {filteredAvailableCourses.map((course) => (
                    <div key={getCourseId(course)} className="course-card-wrapper">
                      <CourseCard
                        course={course}
                        onView={() => openView(course)}
                        showActions={false}
                      />
                      <button
                        className="primary-button"
                        onClick={() => handleEnroll(getCourseId(course))}
                        disabled={enrolling === getCourseId(course)}
                      >
                        {enrolling === getCourseId(course) ? 'Enrolling...' : 'Enroll'}
                      </button>
                    </div>
                  ))}
                </div>
                <div className="results-count">
                  Showing {filteredAvailableCourses.length} of{' '}
                  {availableCourses.filter((course) => !enrolledIds.has(getCourseId(course))).length}{' '}
                  courses
                </div>
              </>
            )}
          </div>
        )}

        {showUnenrollConfirm && (
          <ConfirmationModal
            title="Unenroll from Course"
            message="Are you sure you want to unenroll from this course? You will lose access to all course materials."
            confirmLabel="Unenroll"
            cancelLabel="Cancel"
            onConfirm={handleUnenroll}
            onCancel={() => {
              setShowUnenrollConfirm(false);
              setCourseToUnenroll(null);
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
