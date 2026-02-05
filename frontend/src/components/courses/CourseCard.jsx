import './CourseCard.css';

function CourseCard({ course, variant = 'grid', onClick, onEdit, onDelete }) {
    const isFree = course.price === 0 || course.price === "0";

    function handleStartCourse(e) {
        e.stopPropagation();
        if (course.driveLink) {
            window.open(course.driveLink, '_blank', 'noopener,noreferrer');
        }
    }

    if (variant === 'list') {
        return (
            <div className="course-card course-card-list" onClick={onClick}>
                <div className="card-image-wrapper">
                    <img src={course.thumbnail || 'https://via.placeholder.com/300'} alt={course.title} className="card-image" />
                    <div className="card-badges">
                        {course.status === 'Published' && <span className="badge badge-published">Published</span>}
                        {course.status === 'Draft' && <span className="badge badge-draft">Draft</span>}
                    </div>
                </div>

                <div className="card-content">
                    <div className="list-main-info">
                        <h3 className="course-title">{course.title}</h3>
                        <p className="course-desc">{course.description ? course.description.substring(0, 100) + '...' : 'No description'}</p>
                        <div className="tag-row">
                            <span className="tag-pill tag-purple">{course.category || 'General'}</span>
                            <span className="tag-pill tag-blue">{course.difficulty || 'All Levels'}</span>
                            {isFree && <span className="tag-pill tag-green">FREE</span>}
                        </div>
                    </div>

                    <div className="list-meta-info">
                        <span>👥 {course.students || 0} students</span>
                        <span>⭐ {course.rating || '0.0'}</span>
                        <span>🕐 {course.duration || '0h'}</span>
                        <span>📖 {course.lessons || 0} lessons</span>
                    </div>

                    <div className="list-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="icon-btn" onClick={() => onEdit && onEdit(course)}>✏️</button>
                        <button className="icon-btn delete" onClick={() => onDelete && onDelete(course)}>🗑️</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="course-card course-card-grid" onClick={onClick}>
            <div className="card-image-wrapper">
                <img src={course.thumbnail || 'https://via.placeholder.com/300'} alt={course.title} className="card-image" />
                <div className="card-badges">
                    {isFree && <span className="badge badge-free">FREE</span>}
                    {course.isbestseller && <span className="badge badge-bestseller">Bestseller</span>}
                </div>
                <button className="like-btn" onClick={(e) => e.stopPropagation()}>♡</button>
            </div>

            <div className="card-content">
                <h3 className="course-title">{course.title}</h3>
                <p className="instructor-name">{course.instructor || 'Unknown Instructor'}</p>

                <div className="card-stats">
                    <span>⭐ {course.rating || 'New'}</span>
                    <span>👥 {course.students ? course.students.toLocaleString() : 0}</span>
                </div>

                <div className="tag-row">
                    <span className="tag-pill tag-blue">{course.category || 'Development'}</span>
                    <span className="tag-pill tag-purple">{course.difficulty || 'Intermediate'}</span>
                </div>

                <div className="card-meta">
                    <span>▶️ {course.lessons || 0} lessons</span>
                    <span>🕐 {course.duration || '0h'}</span>
                </div>

                <button className="start-course-btn" onClick={handleStartCourse}>
                    🚀 Start Course
                </button>
            </div>
        </div>
    );
}

export default CourseCard;
