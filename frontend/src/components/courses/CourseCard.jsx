const TITLE_LIMIT = 64;
const DESCRIPTION_LIMIT = 140;

function Badge({ label, type = 'default' }) {
  return <span className={`badge badge--${type}`}>{label}</span>;
}

const truncateText = (text = '', limit = 80) => {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).trim()}…`;
};

export default function CourseCard({
  course,
  onView,
  onEdit,
  onDelete,
  showActions = true,
}) {
  const isFree = course.price === 0;
  const statusType = course.status ? course.status.toLowerCase() : 'draft';
  const studentsCount = Array.isArray(course.studentsEnrolled)
    ? course.studentsEnrolled.length
    : course.students || 0;
  const rating = course.rating || 0;
  const instructorName = course.instructorId?.name || 'Unknown Instructor';
  const shouldRenderActions = showActions && (onView || onEdit || onDelete);

  const handleCardClick = () => {
    if (onView) {
      onView(course);
    }
  };

  return (
    <article
      className="course-card"
      onClick={onView ? handleCardClick : undefined}
      style={{ cursor: onView ? 'pointer' : 'default' }}
    >
      <div className="course-card__thumbnail">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={`${course.title} thumbnail`} />
        ) : (
          <div className="course-card__placeholder">No image</div>
        )}
      </div>

      <div className="course-card__body">
        <h3 className="course-card__title">
          {truncateText(course.title, TITLE_LIMIT)}
        </h3>

        <p className="course-card__description">
          {truncateText(course.description, DESCRIPTION_LIMIT)}
        </p>

        <div className="course-card__badges">
          <Badge label={course.difficulty} type="difficulty" />
          <Badge label={course.category} type="category" />
          <Badge label={course.status || 'Published'} type={`status-${statusType}`} />
          <Badge label={isFree ? 'FREE' : `$${course.price}`} type={isFree ? 'free' : 'paid'} />
        </div>

        <dl className="course-card__stats">
          <div>
            <dt>Students</dt>
            <dd>{studentsCount}</dd>
          </div>

          <div>
            <dt>Rating</dt>
            <dd>{rating > 0 ? rating.toFixed(1) : 'N/A'}</dd>
          </div>

          <div>
            <dt>Duration</dt>
            <dd>{course.duration}</dd>
          </div>

          <div>
            <dt>Lessons</dt>
            <dd>{course.lessons || 0}</dd>
          </div>

          {course.instructorId && (
            <div>
              <dt>Instructor</dt>
              <dd>{instructorName}</dd>
            </div>
          )}
        </dl>
      </div>

      {shouldRenderActions && (
        <div
          className="course-card__actions"
          onClick={(event) => event.stopPropagation()}
        >
          {onView && (
            <button type="button" className="button" onClick={() => onView(course)}>
              View
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              className="button button--primary"
              onClick={() => onEdit(course)}
            >
              Edit
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              className="button button--danger"
              onClick={() => onDelete(course)}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
