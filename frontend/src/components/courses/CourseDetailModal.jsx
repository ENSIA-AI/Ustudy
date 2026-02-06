import './CourseDetailModal.css';

function CourseDetailModal({ course, onClose, onEnroll }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content detail-modal" onClick={e => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>
                    ✕
                </button>

                <img
                    src={course.thumbnail || 'https://via.placeholder.com/800x400'}
                    alt={course.title}
                    className="modal-image"
                />

                <div className="modal-body">
                    <div className="modal-header-section">
                        <h2 className="modal-title">{course.title}</h2>
                    </div>

                    <p className="modal-instructor">by {course.instructor || 'Unknown Instructor'}</p>

                    <div className="modal-tags">
                        <span className="modal-tag tag-blue">{course.category || 'Development'}</span>
                        <span className="modal-tag tag-purple">{course.difficulty || 'Intermediate'}</span>
                    </div>

                    <div className="modal-stats">
                        <div className="stat-item">
                            <span className="stat-icon">🕐</span>
                            <span>{course.duration || '0h'}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">📖</span>
                            <span>{course.lessons || 0} lessons</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">👥</span>
                            <span>{course.students || 0} students</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">⭐</span>
                            <span>{course.rating || 0} rating</span>
                        </div>
                    </div>

                    <div className="modal-description">
                        <h3>About this course</h3>
                        <p>{course.description}</p>
                    </div>

                    {onEnroll && (
                        <button className="enroll-btn" onClick={() => onEnroll(course.course_id)}>
                            Enroll Now
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CourseDetailModal;
