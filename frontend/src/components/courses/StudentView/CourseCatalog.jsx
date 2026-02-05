import { useState, useEffect } from 'react';
import CourseCard from '../CourseCard';
import CourseDetailModal from '../CourseDetailModal';
import { coursesAPI } from '../../../services/api';
import './CourseCatalog.css';

function CourseCatalog() {
    const [courses, setCourses] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [level, setLevel] = useState('All');
    const [sort, setSort] = useState('Most Popular');
    const [activeTab, setActiveTab] = useState('All Courses');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses() {
        setLoading(true);
        try {
            const data = await coursesAPI.getAllCourses();
            setCourses(Array.isArray(data) ? data : data.courses || []);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    }

    function getFilteredCourses() {
        let result = [...courses];

        if (search) {
            const q = search.toLowerCase();
            result = result.filter(c =>
                c.title?.toLowerCase().includes(q) ||
                c.description?.toLowerCase().includes(q) ||
                c.instructor?.toLowerCase().includes(q) ||
                c.category?.toLowerCase().includes(q)
            );
        }

        if (category !== 'All') {
            result = result.filter(c => c.category === category);
        }

        if (level !== 'All') {
            result = result.filter(c => c.difficulty === level);
        }

        if (activeTab === 'Bestsellers') {
            result = result.filter(c => c.isbestseller);
        } else if (activeTab === 'New') {
            result = result.filter(c => c.isnew);
        } else if (activeTab === 'Free Courses') {
            result = result.filter(c => c.price === 0 || c.price === '0');
        }

        if (sort === 'Most Popular') {
            result.sort((a, b) => (b.students || 0) - (a.students || 0));
        } else if (sort === 'Newest') {
            result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }

        return result;
    }

    async function handleEnroll(courseId) {
        try {
            await coursesAPI.enroll(courseId);
            alert('Enrolled successfully!');
            setSelectedCourse(null);
        } catch (err) {
            alert('Enrollment failed');
        }
    }

    const filteredCourses = getFilteredCourses();
    const tabs = ['All Courses', 'Bestsellers', 'New', 'Free Courses'];

    return (
        <div className="course-catalog">
            <div className="catalog-header">
                <h2 className="catalog-title"><span className="text-grad">Course</span> Catalog</h2>
                <p className="catalog-subtitle">Discover our comprehensive collection of courses.</p>
            </div>

            <div className="filters-bar">
                <div className="search-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search courses, instructors, technologies..."
                        className="search-input"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="dropdowns-group">
                    <select
                        className="filter-select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        <option value="Web Development">Web Development</option>
                        <option value="Development">Development</option>
                        <option value="Design">Design</option>
                        <option value="Data Science">Data Science</option>
                        <option value="Business">Business</option>
                    </select>

                    <select
                        className="filter-select"
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                    >
                        <option value="All">All Levels</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>

                    <select
                        className="filter-select"
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                    >
                        <option value="Most Popular">Most Popular</option>
                        <option value="Newest">Newest</option>
                    </select>
                </div>
            </div>

            <div className="tabs-bar">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-state">Loading courses...</div>
            ) : filteredCourses.length === 0 ? (
                <div className="empty-state">No courses match your filters.</div>
            ) : (
                <div className="courses-grid">
                    {filteredCourses.map(course => (
                        <CourseCard
                            key={course.course_id}
                            course={course}
                            onClick={() => setSelectedCourse(course)}
                        />
                    ))}
                </div>
            )}

            {selectedCourse && (
                <CourseDetailModal
                    course={selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                    onEnroll={handleEnroll}
                />
            )}
        </div>
    );
}

export default CourseCatalog;
