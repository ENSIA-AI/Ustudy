import { useState, useEffect } from 'react';
import { coursesAPI } from '../../services/api';
import ConfirmationModal from './ConfirmationModal';
import CourseDetailModal from './CourseDetailModal';
import './CourseManagement.css';

import SearchFilters from './SearchFilters';

function ManageCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    const [activeTab, setActiveTab] = useState('All');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Development',
        difficulty: 'Beginner',
        duration: '',
        lessons: '',
        thumbnail: '',
        content_url: ''
    });

    const [formErrors, setFormErrors] = useState({});

    const [courseToDelete, setCourseToDelete] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses(showLoading = true) {
        try {
            if (showLoading) setLoading(true);
            const data = await coursesAPI.getInstructorCourses();
            setCourses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            if (showLoading) setLoading(false);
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

    function validateField(name, value) {
        let error = '';

        if (name === 'title') {
            if (!value.trim()) {
                error = 'Title is required';
            } else if (value.trim().length < 5) {
                error = 'Title must be at least 5 characters';
            } else if (value.trim().length > 100) {
                error = 'Title must be less than 100 characters';
            }
        }

        if (name === 'description') {
            if (!value.trim()) {
                error = 'Description is required';
            } else if (value.trim().length < 20) {
                error = 'Description must be at least 20 characters';
            } else if (value.trim().length > 500) {
                error = 'Description must be less than 500 characters';
            }
        }

        if (name === 'content_url') {
            if (!value.trim()) {
                error = 'Content link is required';
            } else if (!value.startsWith('http://') && !value.startsWith('https://')) {
                error = 'Content link must be a valid URL (start with http:// or https://)';
            }
        }

        if (name === 'thumbnail' && value.trim()) {
            if (!value.startsWith('http://') && !value.startsWith('https://')) {
                error = 'Thumbnail must be a valid URL or leave empty';
            }
        }

        if (name === 'duration') {
            if (!value.trim()) {
                error = 'Duration is required';
            } else if (value.trim().length < 2) {
                error = 'Duration must be at least 2 characters (e.g., 2h)';
            } else if (value.trim().length > 20) {
                error = 'Duration must be less than 20 characters';
            }
        }

        if (name === 'lessons' && value) {
            const num = parseInt(value);
            if (isNaN(num) || num < 1 || num > 1000) {
                error = 'Lessons must be between 1 and 1000';
            }
        }

        setFormErrors(prev => ({
            ...prev,
            [name]: error
        }));

        return error;
    }

    function handleInputChange(e) {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        validateField(name, value);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const errors = {};

        if (!formData.title.trim()) {
            errors.title = 'Title is required';
        } else if (formData.title.trim().length < 5) {
            errors.title = 'Title must be at least 5 characters';
        } else if (formData.title.trim().length > 100) {
            errors.title = 'Title must be less than 100 characters';
        }

        if (!formData.description.trim()) {
            errors.description = 'Description is required';
        } else if (formData.description.trim().length < 20) {
            errors.description = 'Description must be at least 20 characters';
        } else if (formData.description.trim().length > 500) {
            errors.description = 'Description must be less than 500 characters';
        }

        if (!formData.content_url.trim()) {
            errors.content_url = 'Content link is required';
        } else if (!formData.content_url.startsWith('http://') && !formData.content_url.startsWith('https://')) {
            errors.content_url = 'Content link must be a valid URL (start with http:// or https://)';
        }

        if (formData.thumbnail && formData.thumbnail.trim() && !formData.thumbnail.startsWith('http://') && !formData.thumbnail.startsWith('https://')) {
            errors.thumbnail = 'Thumbnail must be a valid URL or leave empty';
        }

        if (!formData.duration.trim()) {
            errors.duration = 'Duration is required';
        } else if (formData.duration.trim().length < 2) {
            errors.duration = 'Duration must be at least 2 characters (e.g., 2h)';
        } else if (formData.duration.trim().length > 20) {
            errors.duration = 'Duration must be less than 20 characters';
        }

        if (formData.lessons && (parseInt(formData.lessons) < 1 || parseInt(formData.lessons) > 1000)) {
            errors.lessons = 'Lessons must be between 1 and 1000';
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        try {
            setIsSubmitting(true);
            if (isEditing && formData.course_id) {
                await coursesAPI.updateCourse(formData.course_id, formData);
            } else {
                await coursesAPI.createCourse(formData);
            }

            setFormData({
                title: '',
                description: '',
                category: 'Development',
                difficulty: 'Beginner',
                duration: '',
                lessons: '',
                thumbnail: '',
                content_url: ''
            });
            setFormErrors({});
            setIsFormVisible(false);
            setIsEditing(false);
            loadCourses(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeleteConfirm(courseId) {
        if (!courseId) return;
        try {
            await coursesAPI.deleteCourse(courseId);
            setCourseToDelete(null);
            loadCourses(false);
        } catch (err) {
            setError(err.message);
        }
    }

    const totalCourses = courses.length;
    const totalStudents = courses.reduce((acc, course) => acc + (course.student_count || 0), 0);

    if (loading) return <div style={{ color: 'white', padding: '16px' }}>Loading dashboard...</div>;

    return (
        <div className="course-management-container">
            <div className="dashboard-header-centered">
                <h2 className="section-title">
                    <span className="title-highlight">Manage</span> Courses
                </h2>
                <div className="header-actions-centered">
                    <button
                        className="create-btn-large"
                        onClick={() => {
                            if (isFormVisible) {
                                setFormData({
                                    title: '',
                                    description: '',
                                    category: 'Development',
                                    difficulty: 'Beginner',
                                    duration: '',
                                    lessons: '',
                                    thumbnail: '',
                                    content_url: ''
                                });
                                setIsEditing(false);
                            }
                            setIsFormVisible(!isFormVisible);
                        }}
                    >
                        {isFormVisible ? 'Cancel' : '+ Add New Course'}
                    </button>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' }}>📚</div>
                    <div className="stat-info">
                        <span className="stat-value">{totalCourses}</span>
                        <span className="stat-label">Total Courses</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>👥</div>
                    <div className="stat-info">
                        <span className="stat-value">{totalStudents}</span>
                        <span className="stat-label">Total Students</span>
                    </div>
                </div>
            </div>

            {isFormVisible && (
                <form onSubmit={handleSubmit} className="course-form">
                    <h3 className="form-title">{isEditing ? 'Edit Course' : 'Create New Course'}</h3>

                    <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="form-group">
                            <label className="form-label">Course Title</label>
                            <input
                                type="text"
                                name="title"
                                placeholder="e.g. Advanced React Patterns"
                                value={formData.title}
                                onChange={handleInputChange}
                                className={`form-input ${formErrors.title ? 'input-error' : ''}`}
                                required
                                minLength="5"
                                maxLength="100"
                            />
                            {formErrors.title && <span className="error-text">{formErrors.title}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                className="form-input"
                            >
                                <option>Development</option>
                                <option>Business</option>
                                <option>Design</option>
                                <option>Marketing</option>
                                <option>Science</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Difficulty Level</label>
                            <select
                                name="difficulty"
                                value={formData.difficulty}
                                onChange={handleInputChange}
                                className="form-input"
                            >
                                <option>Beginner</option>
                                <option>Intermediate</option>
                                <option>Advanced</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Estimated Duration</label>
                            <input
                                type="text"
                                name="duration"
                                placeholder="e.g. 10 hours 30 mins"
                                value={formData.duration}
                                onChange={handleInputChange}
                                className={`form-input ${formErrors.duration ? 'input-error' : ''}`}
                                required
                                minLength="2"
                                maxLength="20"
                            />
                            {formErrors.duration && <span className="error-text">{formErrors.duration}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Total Lessons</label>
                            <input
                                type="number"
                                name="lessons"
                                placeholder="e.g. 42"
                                min="1"
                                max="1000"
                                value={formData.lessons}
                                onChange={handleInputChange}
                                className={`form-input ${formErrors.lessons ? 'input-error' : ''}`}
                            />
                            {formErrors.lessons && <span className="error-text">{formErrors.lessons}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Thumbnail URL</label>
                            <input
                                type="text"
                                name="thumbnail"
                                placeholder="https://..."
                                value={formData.thumbnail}
                                onChange={handleInputChange}
                                className={`form-input ${formErrors.thumbnail ? 'input-error' : ''}`}
                            />
                            {formErrors.thumbnail && <span className="error-text">{formErrors.thumbnail}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Course Content Link (External)</label>
                        <input
                            type="text"
                            name="content_url"
                            placeholder="e.g. https://drive.google.com/share-link"
                            value={formData.content_url}
                            onChange={handleInputChange}
                            className={`form-input ${formErrors.content_url ? 'input-error' : ''}`}
                            required
                        />
                        {formErrors.content_url && <span className="error-text">{formErrors.content_url}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            placeholder="Course details..."
                            value={formData.description}
                            onChange={handleInputChange}
                            className={`form-input area-input ${formErrors.description ? 'input-error' : ''}`}
                            required
                            minLength="20"
                            maxLength="500"
                        />
                        {formErrors.description && <span className="error-text">{formErrors.description}</span>}
                    </div>

                    <button
                        type="submit"
                        className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
                        disabled={isSubmitting}
                        style={{ width: '100%' }}
                    >
                        {isSubmitting ? 'Processing...' : (isEditing ? 'Save Changes' : 'Create Course')}
                    </button>

                </form>
            )}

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
                    <div className="empty-state-icon">📝</div>
                    {courses.length === 0 ? (
                        <>
                            <h3>No courses created yet</h3>
                            <p>Start your teaching journey by creating your first course!</p>
                            <button
                                className="create-btn"
                                onClick={() => setIsFormVisible(true)}
                                style={{ marginTop: '20px' }}
                            >
                                Create Your First Course
                            </button>
                        </>
                    ) : (
                        <>
                            <h3>No matches found</h3>
                            <p>Try adjusting your search filters.</p>
                        </>
                    )}
                </div>
            ) : (
                <div className="courses-grid">
                    {filteredCourses.map(course => (
                        <div
                            key={course.course_id}
                            className="course-card-wrapper"
                            onClick={() => setSelectedCourse(course)}
                        >
                            <div className="course-card grid-variant">
                                <div className="card-image">
                                    <img src={course.thumbnail || '/default-course.jpg'} alt={course.title} />
                                </div>
                                <div className="card-content">
                                    <h3 className="card-title">{course.title}</h3>
                                    <div className="card-meta">
                                        <span className="stat-badge">👥 {course.student_count || 0} Students</span>
                                    </div>
                                    <p className="card-description">{course.description}</p>
                                    <div className="card-footer" style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            className="card-btn edit-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setFormData({
                                                    ...course,
                                                    category: course.category || 'Development',
                                                    difficulty: course.difficulty || 'Beginner',
                                                    content_url: course.content_url || ''
                                                });
                                                setIsEditing(true);
                                                setIsFormVisible(true);
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="card-btn delete-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setCourseToDelete(course);
                                            }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {courseToDelete && (
                <ConfirmationModal
                    title="Delete Course"
                    message={`Are you sure you want to delete "${courseToDelete.title}"? This action is IRREVERSIBLE and will remove all student enrollments.`}
                    onConfirm={() => handleDeleteConfirm(courseToDelete.course_id)}
                    onCancel={() => setCourseToDelete(null)}
                    confirmLabel="Delete Permanently"
                    isDanger={true}
                />
            )}

            {selectedCourse && (
                <CourseDetailModal
                    course={selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                    isInstructor={true}
                    isEnrolled={false}
                    onDelete={() => {
                        setSelectedCourse(null);
                        setCourseToDelete(selectedCourse.course_id);
                    }}
                    onEdit={(course) => {
                        setFormData({
                            ...course,
                            category: course.category || 'Development',
                            difficulty: course.difficulty || 'Beginner',
                            content_url: course.content_url || ''
                        });
                        setIsFormVisible(true);
                        setSelectedCourse(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                />
            )}
        </div>
    );
}

export default ManageCourses;
