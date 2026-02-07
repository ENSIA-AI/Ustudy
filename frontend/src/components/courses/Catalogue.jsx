import { useState, useEffect } from 'react';
import { coursesAPI } from '../../services/api';
import CourseDetailModal from './CourseDetailModal';
import './CourseCatalog.css';
import './CourseCard.css';

import SearchFilters from './SearchFilters';

function Catalogue({ onEnroll }) {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);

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
            const data = await coursesAPI.getCatalogue();
            setCourses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleEnroll(courseId) {
        try {
            await onEnroll(courseId);
            setSelectedCourse(null);
            loadCourses();
        } catch (err) {
            alert(err.message);
        }
    }

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.description.toLowerCase().includes(searchQuery.toLowerCase());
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

    if (loading) return <div style={{ color: 'white', padding: '16px' }}>Loading catalogue...</div>;
    if (error) return <div style={{ color: '#ef4444', padding: '16px' }}>Error: {error}</div>;

    return (
        <div className="course-catalog-container">
            <div className="catalog-header">
                <h2 className="section-title">
                    <span className="title-highlight">Course</span> Catalog
                </h2>
                <p className="catalog-subtitle">
                    Discover our comprehensive collection of courses. Learn new skills, advance your career, and achieve your goals.
                </p>
            </div>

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

            {filteredCourses.length === 0 ? (
                <div className="empty-state-container">
                    <div className="empty-state-icon">🔍</div>
                    <h3>No courses found</h3>
                    <p>Try adjusting your search or filters to find what you're looking for.</p>
                </div>
            ) : (
                <div className="courses-grid">
                    {filteredCourses.map(course => (
                        <div key={course.course_id} className="course-card-wrapper" onClick={() => setSelectedCourse(course)}>
                            <div className="course-card grid-variant">
                                <div className="card-image">
                                    <img src={course.thumbnail || '/default-course.jpg'} alt={course.title} />
                                </div>
                                <div className="card-content">
                                    <h3 className="card-title">{course.title}</h3>
                                    <p className="card-instructor">By {course.instructor || 'Instructor'}</p>
                                    <p className="card-description">{course.description}</p>
                                    <div className="card-footer">
                                        <button
                                            className="card-btn enroll-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleEnroll(course.course_id);
                                            }}
                                        >
                                            Enroll Free
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedCourse && (
                <CourseDetailModal
                    course={selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                    onEnroll={handleEnroll}
                    isEnrolled={false}
                />
            )}
        </div>
    );
}

export default Catalogue;
