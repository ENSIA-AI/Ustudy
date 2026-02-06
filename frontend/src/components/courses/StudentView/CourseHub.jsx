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
                            onClick={() => setActiveView('catalog')}
                        >
                            📚 Course Catalog
                        </button>
                        <button
                            className={`nav-btn ${activeView === 'manage' ? 'active' : ''}`}
                            onClick={() => setActiveView('manage')}
                        >
                            {isInstructor ? '⚙️ Manage Courses' : '📖 My Courses'}
                        </button>
                    </nav>
                </header>

                <main className="dashboard-content">
                    {activeView === 'catalog' && <CourseCatalog />}
                    {activeView === 'manage' && isInstructor && <CourseManagement />}
                    {activeView === 'manage' && !isInstructor && <StudentCourseManagement />}
                </main>
            </div>
        </CourseRefreshProvider>
    );
}

export default CourseHub;
