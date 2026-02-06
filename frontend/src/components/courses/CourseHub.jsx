import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { coursesAPI } from '../../services/api';
import Catalogue from './Catalogue';
import MyCourses from './MyCourses';
import ManageCourses from './ManageCourses';
import './CourseHub.css';

function CourseHub() {
    const { user } = useAuth();
    const isInstructor = user?.userType === 'instructor' || user?.USER_TYPE === 'instructor';
    const [activeView, setActiveView] = useState('catalogue');

    async function handleEnroll(courseId) {
        await coursesAPI.enroll(courseId);
    }

    async function handleUnenroll(courseId) {
        await coursesAPI.unenroll(courseId);
    }

    return (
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
                        className={`nav-btn ${activeView === 'catalogue' ? 'active' : ''}`}
                        onClick={() => setActiveView('catalogue')}
                    >
                        Course Catalogue
                    </button>

                    <button
                        className={`nav-btn ${activeView === 'enrolled' ? 'active' : ''}`}
                        onClick={() => setActiveView('enrolled')}
                    >
                        My Courses
                    </button>

                    {isInstructor && (
                        <button
                            className={`nav-btn ${activeView === 'manage' ? 'active' : ''}`}
                            onClick={() => setActiveView('manage')}
                        >
                            Manage Courses
                        </button>
                    )}
                </nav>
            </header>

            <main className="dashboard-content">
                {activeView === 'catalogue' && (
                    <Catalogue onEnroll={handleEnroll} />
                )}

                {activeView === 'enrolled' && (
                    <MyCourses
                        onUnenroll={handleUnenroll}
                        onNavigateToCatalogue={() => setActiveView('catalogue')}
                    />
                )}

                {activeView === 'manage' && isInstructor && (
                    <ManageCourses />
                )}
            </main>
        </div>
    );
}

export default CourseHub;
