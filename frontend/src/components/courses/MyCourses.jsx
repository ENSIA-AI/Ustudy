import { useState, useEffect } from 'react';
import { coursesAPI } from '../../services/api';
import CourseDetailModal from './CourseDetailModal';
import ConfirmationModal from './ConfirmationModal';
import './CourseCatalog.css';
import './CourseCard.css';

import SearchFilters from './SearchFilters';

function MyCourses({ onUnenroll, onNavigateToCatalogue }) {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [courseToUnenroll, setCourseToUnenroll] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    const [activeTab, setActiveTab] = useState('All');

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses() {
        try {
            setLoading(true);
            const data = await coursesAPI.getMyCourses();
            setCourses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function handleUnenrollClick(courseId) {
        setCourseToUnenroll(courseId);
    }

    async function handleUnenrollConfirm() {
        if (!courseToUnenroll) return;
        try {
            await onUnenroll(courseToUnenroll);
            setCourseToUnenroll(null);
            setSelectedCourse(null);
            loadCourses();
        } catch (err) {
            alert(err.message);
        }
    }

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
        const matchesDifficulty = selectedDifficulty === 'All' || course.difficulty === selectedDifficulty;
        const matchesTab = activeTab === 'All' ||
            (activeTab === 'Free') ||
            (activeTab === 'New') ||
            (activeTab === 'Bestsellers');
        return matchesSearch && matchesCategory && matchesDifficulty && matchesTab;
    }).sort((a, b) => {
        if (activeTab === 'New') return new Date(b.created_at) - new Date(a.created_at);
        if (activeTab === 'Bestsellers') return (b.student_count || 0) - (a.student_count || 0);
        return 0;
    });

    if (loading) return <div style={{ color: 'white', padding: '16px' }}>Loading my courses...</div>;
    if (error) return <div style={{ color: '#ef4444', padding: '16px' }}>Error: {error}</div>;

    return (
        <div className="course-catalog-container">
            <div className="catalog-header">
                <h2 className="section-title">
                    <span className="title-highlight">My</span> Courses
                </h2>
                <p className="catalog-subtitle">
                    Manage and continue your learning journey.
                </p>
            </div>

            {courses.length === 0 ? (
                <div className="empty-state-container">
                    <div className="empty-state-icon">📚</div>
                    <h3>No enrolled courses</h3>
                    <p>Browse the catalogue to find your next learning adventure!</p>
                    <button
                        className="create-btn"
                        onClick={onNavigateToCatalogue}
                        style={{ marginTop: '20px' }}
                    >
                        Browse Course Catalogue
                    </button>
                </div>
            ) : (
                <>
                    <SearchFilters
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        selectedDifficulty={selectedDifficulty}
                        setSelectedDifficulty={setSelectedDifficulty}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    <div className="courses-grid">
                        {filteredCourses.length === 0 ? (
                            <div className="empty-state-container">
                                <div className="empty-state-icon">📚</div>
                                <h3>No matches found</h3>
                                <p>Try adjusting your search filters.</p>
                            </div>
                        ) : (
                            filteredCourses.map(course => (
                                <div key={course.course_id} className="course-card-wrapper" onClick={() => setSelectedCourse(course)}>
                                    <div className="course-card grid-variant">
                                        <div className="card-image">
                                            <img src={course.thumbnail || '/default-course.jpg'} alt={course.title} />
                                        </div>
                                        <div className="card-content">
                                            <h3 className="card-title">{course.title}</h3>
                                            <p className="card-instructor">By {course.instructor_name || 'Instructor'}</p>
                                            <div className="card-footer">
                                                <button
                                                    className="card-btn unenroll-btn"
                                                    style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleUnenrollClick(course.course_id);
                                                    }}
                                                >
                                                    Unenroll
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {selectedCourse && (
                        <CourseDetailModal
                            course={selectedCourse}
                            onClose={() => setSelectedCourse(null)}
                            isEnrolled={true}
                        />
                    )}

                    {courseToUnenroll && (
                        <ConfirmationModal
                            title="Unenroll from Course"
                            message="Are you sure you want to unenroll from this course? You will lose access to all course materials."
                            onConfirm={handleUnenrollConfirm}
                            onCancel={() => setCourseToUnenroll(null)}
                            confirmLabel="Unenroll"
                            isDanger={true}
                        />
                    )}
                </>
            )}
        </div>
    );
}

export default MyCourses;
