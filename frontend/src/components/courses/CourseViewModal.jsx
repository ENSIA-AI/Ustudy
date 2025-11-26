// Course View Modal Component
// Shows detailed course information when user clicks on a course
export default function CourseViewModal({ course, onClose, onMore }) {
  if (!course) return null;

  const isFree = course.price === 0;
  const studentsCount = Array.isArray(course.studentsEnrolled) 
    ? course.studentsEnrolled.length 
    : (course.students || 0);
  const instructorName = course.instructorId?.name || 'Unknown Instructor';

  // Close modal when clicking outside
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle "More" button - opens Google Drive
  const handleMoreClick = () => {
    // Simple window.open to Google Drive
    // You can replace this URL with actual course content link
    window.open('https://drive.google.com', '_blank');
    if (onMore) onMore();
  };

  return (
    <div className="course-view-overlay" onClick={handleOverlayClick}>
      <div className="course-view-modal">
        <button
          className="course-view-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        {course.thumbnail && (
          <div className="course-view-modal__thumbnail">
            <img src={course.thumbnail} alt={course.title} />
          </div>
        )}

        <div className="course-view-modal__content">
          <h2 className="course-view-modal__title">{course.title}</h2>
          
          <div className="course-view-modal__badges">
            <span className="course-view-badge course-view-badge--difficulty">{course.difficulty}</span>
            <span className="course-view-badge course-view-badge--category">{course.category}</span>
            <span className="course-view-badge course-view-badge--price">
              {isFree ? 'FREE' : `$${course.price}`}
            </span>
          </div>

          <div className="course-view-modal__description">
            <h3>Description</h3>
            <p>{course.description}</p>
          </div>

          <div className="course-view-modal__details">
            <div className="course-view-detail">
              <span className="course-view-detail__label">Instructor:</span>
              <span className="course-view-detail__value">{instructorName}</span>
            </div>
            <div className="course-view-detail">
              <span className="course-view-detail__label">Students Enrolled:</span>
              <span className="course-view-detail__value">{studentsCount}</span>
            </div>
            <div className="course-view-detail">
              <span className="course-view-detail__label">Duration:</span>
              <span className="course-view-detail__value">{course.duration}</span>
            </div>
            <div className="course-view-detail">
              <span className="course-view-detail__label">Lessons:</span>
              <span className="course-view-detail__value">{course.lessons || 0}</span>
            </div>
            {course.rating > 0 && (
              <div className="course-view-detail">
                <span className="course-view-detail__label">Rating:</span>
                <span className="course-view-detail__value">{course.rating.toFixed(1)} ⭐</span>
              </div>
            )}
          </div>

          <div className="course-view-modal__actions">
            <button
              className="course-view-modal__button course-view-modal__button--more"
              onClick={handleMoreClick}
            >
              More
            </button>
            <button
              className="course-view-modal__button course-view-modal__button--close"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

