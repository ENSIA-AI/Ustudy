import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { CourseRefreshProvider } from '../../../context/CourseRefreshContext';
import CourseCatalog from './CourseCatalog';
import CourseManagement from '../CourseManagement';
import StudentCourseManagement from '../StudentCourseManagement';
import './CourseHub.css';

function CourseHub() {
    const { user } = useAuth();
    const isInstructor = user?.userType === 'instructor';
    const [activeView, setActiveView] = useState('catalog');
    const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
    const { refreshTrigger, triggerRefresh } = useCourseRefresh();

    useEffect(() => {
        async function fetchEnrolledIds() {
            if (user?.id) {
                try {
                    const data = await coursesAPI.getEnrolledCourses(user.id);
                    setEnrolledCourseIds(Array.isArray(data) ? data.map(c => c.course_id) : []);
                } catch (err) {
                    setEnrolledCourseIds([]);
                }
            }
        }
        fetchEnrolledIds();
    }, [refreshTrigger, user]);

    async function handleEnroll(course) {
        try {
            await coursesAPI.enroll(course.course_id);
            triggerRefresh();
        } catch (err) {
            alert('Enrollment failed');
        }
    }

    return (
        <CourseRefreshProvider>
            <div className="course-hub-dashboard">
                <header className="dashboard-header">
                    <div className="header-content">
                        <h1 className="dashboard-title">Course Hub</h1>
                        <p className="dashboard-subtitle">
                            Discover, enroll, and manage your learning journey
                        </p>
                    </div>

                    <nav className="dashboard-nav">
                        <button
                            className={`nav-btn ${activeView === 'catalog' ? 'active' : ''}`}
                            style={activeView === 'catalog' ? { background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)', color: 'white', borderColor: 'transparent', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)' } : {}}
                            onClick={() => setActiveView('catalog')}
                        >
                            📚 Course Catalog
                        </button>

                        <button
                            className={`nav-btn ${activeView === 'enrolled' ? 'active' : ''}`}
                            style={activeView === 'enrolled' ? { background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)', color: 'white', borderColor: 'transparent', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)' } : {}}
                            onClick={() => setActiveView('enrolled')}
                        >
                            📖 My Courses
                        </button>

                        {isInstructor && (
                            <button
                                className={`nav-btn ${activeView === 'manage' ? 'active' : ''}`}
                                style={activeView === 'manage' ? { background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)', color: 'white', borderColor: 'transparent', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)' } : {}}
                                onClick={() => setActiveView('manage')}
                            >
                                ⚙️ Manage My Courses
                            </button>
                        )}
                    </nav>
                </header>

                <main className="dashboard-content">
                    {activeView === 'catalog' && <CourseCatalog onEnroll={handleEnroll} enrolledCourseIds={enrolledCourseIds} />}
                    {activeView === 'enrolled' && <StudentCourseManagement />}
                    {activeView === 'manage' && isInstructor && <CourseManagement />}
                </main>
            </div>
        </CourseRefreshProvider>
    );
}

export default CourseHub;
