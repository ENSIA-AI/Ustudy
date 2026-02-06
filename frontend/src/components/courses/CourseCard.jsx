import './CourseCard.css';

function CourseCard({ course, variant = 'grid', onClick, onEdit, onDelete }) {
  const isFree = course.price === 0 || course.price === "0";

  function handleStartCourse(e) {
    e.stopPropagation();
    const link = course.driveLink || course.drive_link;
    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      alert('No course link available');
    }
  }

  if (variant === 'list') {
    return (
      <div className="course-card course-card-list" onClick={onClick}>
        <img
          src={course.thumbnail || 'https://via.placeholder.com/400x300'}
          alt={course.title}
          className="card-image"
        />
        <div className="card-content">
          <div className="card-header">
            <div>
              <h3 className="card-title">{course.title}</h3>
              <p className="card-instructor">by {course.instructor || 'Unknown'}</p>
            </div>
            <span className={`card-price ${isFree ? 'free' : ''}`}>
              {isFree ? 'Free' : `$${course.price}`}
            </span>
          </div>
          <p className="card-description">{course.description}</p>
          <div className="card-tags">
            <span className="tag-pill tag-blue">{course.category || 'Development'}</span>
            <span className="tag-pill tag-purple">{course.difficulty || 'Intermediate'}</span>
          </div>
          <div className="card-meta">
            <span>🕐 {course.duration || '0h'}</span>
            <span>📖 {course.lessons || 0} lessons</span>
            <span>👥 {course.students || 0} students</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="course-card" onClick={onClick}>
      <img
        src={course.thumbnail || 'https://via.placeholder.com/400x300'}
        alt={course.title}
        className="card-image"
      />
      <div className="card-content">
        <div className="card-header">
          <h3 className="card-title">{course.title}</h3>
          <span className={`card-price ${isFree ? 'free' : ''}`}>
            {isFree ? 'Free' : `$${course.price}`}
          </span>
        </div>
        <p className="card-instructor">by {course.instructor || 'Unknown'}</p>
        <p className="card-description">{course.description}</p>
        <div className="card-tags">
          <span className="tag-pill tag-blue">{course.category || 'Development'}</span>
          <span className="tag-pill tag-purple">{course.difficulty || 'Intermediate'}</span>
        </div>

        <div className="card-meta">
          <span>🕐 {course.duration || '0h'}</span>
          <span>📖 {course.lessons || 0} lessons</span>
        </div>

        <button className="start-course-btn" onClick={handleStartCourse}>
          ▶️ Start Course
        </button>
      </div>
    </div>
  );
}

export default CourseCard;
