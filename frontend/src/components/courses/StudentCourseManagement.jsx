import { useState, useEffect } from 'react';
import CourseCard from './CourseCard';
import { coursesAPI } from '../../services/api';
import { useCourseRefresh } from '../../context/CourseRefreshContext';
import './StudentCourseManagement.css';

function StudentCourseManagement() {
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [level, setLevel] = useState('All');
    const [loading, setLoading] = useState(true);
    const { refreshTrigger, triggerRefresh } = useCourseRefresh();

    useEffect(() => {
        fetchEnrolledCourses();
    }, [refreshTrigger]);

    async function fetchEnrolledCourses() {
        try {
            setLoading(true);
            const userId = JSON.parse(localStorage.getItem('user'))?.id;
            if (userId) {
                const data = await coursesAPI.getEnrolledCourses(userId);
                setEnrolledCourses(data || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    function getFilteredCourses() {
        let result = [...enrolledCourses];
        if (search) {
            const q = search.toLowerCase();
            result = result.filter(c =>
                c.title?.toLowerCase().includes(q) ||
                c.description?.toLowerCase().includes(q) ||
                c.instructor?.toLowerCase().includes(q)
            );
        }
        if (category !== 'All') {
            result = result.filter(c => c.category === category);
        }
        if (level !== 'All') {
            result = result.filter(c => c.difficulty === level);
        }
        return result;
    }

    async function handleUnenroll(courseId) {
        if (!confirm('Are you sure you want to unenroll from this course?')) return;
        try {
            await coursesAPI.unenroll(courseId);
            triggerRefresh();
        } catch (err) {
            console.error('Failed to unenroll:', err);
        }
    }

    const filteredCourses = getFilteredCourses();

    return (
        <div className="section-container">
            <div className="section-header">
                <h2 className="section-title">
                    <span className="title-accent">My</span> Courses
                </h2>
                <p className="section-subtitle">Your enrolled courses and learning progress</p>
            </div>

            <div className="filters-section">
                <div className="search-bar">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search your enrolled courses..."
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
                <span>{filteredCourses.length} enrolled course{filteredCourses.length !== 1 ? 's' : ''}</span>
            </div>

            {loading ? (
                <div className="state-message">
                    <div className="loading-spinner"></div>
                    <p>Loading your courses...</p>
                </div>
            ) : filteredCourses.length === 0 ? (
                <div className="state-message empty">
                    <span className="empty-icon">📚</span>
                    <h3>No enrolled courses yet</h3>
                    <p>Browse the course catalog and start learning today!</p>
                </div>
            ) : (
                <div className="courses-grid">
                    {filteredCourses.map(course => (
                        <div key={course.course_id} className="course-card-wrapper">
                            <CourseCard course={course} variant="grid" />
                            <button
                                className="action-btn unenroll-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleUnenroll(course.course_id);
                                }}
                            >
                                <span>✖</span> Unenroll
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentCourseManagement;
