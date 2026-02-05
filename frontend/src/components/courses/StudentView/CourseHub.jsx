import { useState } from 'react';
import CourseCatalog from './CourseCatalog';
import CourseManagement from '../CourseManagement';
import './CourseHub.css';

function CourseHub() {
    const [activeView, setActiveView] = useState('catalog');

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
                        className={`nav-btn ${activeView === 'catalog' ? 'active' : ''}`}
                        onClick={() => setActiveView('catalog')}
                    >
                        📚 Course Catalog
                    </button>
                    <button
                        className={`nav-btn ${activeView === 'manage' ? 'active' : ''}`}
                        onClick={() => setActiveView('manage')}
                    >
                        ⚙️ Manage Courses
                    </button>
                </nav>
            </header>

            <main className="dashboard-content">
                {activeView === 'catalog' && <CourseCatalog />}
                {activeView === 'manage' && <CourseManagement />}
            </main>
        </div>
    );
}

export default CourseHub;
