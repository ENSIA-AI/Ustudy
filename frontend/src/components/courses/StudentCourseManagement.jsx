import { useState, useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import CourseCard from './CourseCard';
import { coursesAPI } from '../../services/api';
import { useCourseRefresh } from '../../context/CourseRefreshContext';
import './StudentCourseManagement.css';

function StudentCourseManagement() {
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { refreshTrigger, triggerRefresh } = useCourseRefresh();

    useEffect(() => {
        fetchEnrolledCourses();
    }, [refreshTrigger]);

    const fetchEnrolledCourses = async () => {
        try {
            setLoading(true);
            const userId = JSON.parse(localStorage.getItem('user'))?.id;
            if (userId) {
                const data = await coursesAPI.getEnrolledCourses(userId);
                setEnrolledCourses(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUnenroll = async (courseId) => {
        if (!confirm('Are you sure you want to unenroll from this course?')) return;
        try {
            await coursesAPI.unenroll(courseId);
            triggerRefresh();
        } catch (err) {
            console.error('Failed to unenroll:', err);
        }
    };

    return (
        <div className="student-management-container">
            <div className="management-header">
                <div>
                    <h2 className="management-title">
                        <span className="title-accent">My</span> Courses
                    </h2>
                    <p className="management-subtitle">Manage your enrolled courses</p>
                </div>
            </div>

            {loading ? (
                <div className="loading-message">Loading your courses...</div>
            ) : enrolledCourses.length === 0 ? (
                <div className="empty-message">
                    <BookOpen size={48} />
                    <p>No enrolled courses yet. Browse the catalog to get started!</p>
                </div>
            ) : (
                <div className="courses-grid">
                    {enrolledCourses.map(course => (
                        <div key={course.course_id} className="course-card-wrapper">
                            <CourseCard
                                course={course}
                                variant="grid"
                            />
                            <button
                                className="unenroll-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleUnenroll(course.course_id);
                                }}
                                title="Unenroll from course"
                            >
                                ✖️ Unenroll
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentCourseManagement;
