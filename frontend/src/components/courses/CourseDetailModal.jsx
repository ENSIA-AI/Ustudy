import { useState } from 'react';
import './CourseDetailModal.css';

function CourseDetailModal({ course, onClose, onEnroll }) {
    const [loading, setLoading] = useState(false);

    if (!course) return null;

    async function handleEnroll() {
        setLoading(true);
        try {
            await onEnroll(course.course_id);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    }

    function handleStartCourse() {
        if (course.driveLink) {
            window.open(course.driveLink, '_blank', 'noopener,noreferrer');
        }
    }

    const isFree = course.price === 0 || course.price === "0";

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>✕</button>

                <div className="modal-body">
                    <div className="modal-left">
                        <div className="modal-header">
                            <span className="modal-tag">{course.category || 'Development'}</span>
                            {course.isbestseller && <span className="modal-tag bestseller">Bestseller</span>}
                        </div>

                        <h2 className="modal-title">{course.title}</h2>
                        <p className="modal-description">{course.description}</p>

                        <div className="modal-meta">
                            <div className="meta-item">
                                <span className="meta-label">📅 Updated</span>
                                <span className="meta-value">2024</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">📚 Level</span>
                                <span className="meta-value">{course.difficulty}</span>
                            </div>
                            <div className="meta-item">
                                <span className="meta-label">👨‍🏫 Instructor</span>
                                <span className="meta-value">{course.instructor || 'Unknown'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="modal-right">
                        <div className="modal-card">
                            <div className="price-section">
                                <span className="price-label">{isFree ? 'FREE' : `$${course.price}`}</span>
                                <p className="price-sub">Full access</p>
                            </div>

                            <button className="enroll-btn" onClick={handleEnroll} disabled={loading}>
                                {loading ? 'Enrolling...' : '✓ Enroll Now'}
                            </button>

                            {course.driveLink && (
                                <button className="start-btn" onClick={handleStartCourse}>
                                    🚀 Start Course
                                </button>
                            )}

                            <div className="stats-list">
                                <div className="stat-row">
                                    <span>Duration</span>
                                    <strong>{course.duration || 'N/A'}</strong>
                                </div>
                                <div className="stat-row">
                                    <span>Lessons</span>
                                    <strong>{course.lessons || 0}</strong>
                                </div>
                                <div className="stat-row">
                                    <span>Students</span>
                                    <strong>{course.students ? course.students.toLocaleString() : 0}</strong>
                                </div>
                                <div className="stat-row">
                                    <span>Certificate</span>
                                    <strong className="included">Included</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CourseDetailModal;
