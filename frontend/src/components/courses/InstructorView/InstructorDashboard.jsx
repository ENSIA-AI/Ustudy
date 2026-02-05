import React, { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import CourseCard from '../CourseCard';
import CreateCourseModal from './CreateCourseModal';
import { coursesAPI } from '../../../services/api';
import './InstructorDashboard.css';

const InstructorDashboard = () => {
    const [courses, setCourses] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchInstructorCourses();
    }, []);

    const fetchInstructorCourses = async () => {
        setLoading(true);
        try {
            const data = await coursesAPI.getInstructorCourses();
            setCourses(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        try {
            await coursesAPI.delete(courseId);
            setCourses(courses.filter(c => c.course_id !== courseId));
        } catch (err) {
            alert('Failed to delete course');
        }
    };

    const handleEdit = (course) => {
        setEditingCourse(course);
        setShowCreateModal(true);
    };

    const handleCreateOrUpdate = async (courseData) => {
        try {
            if (editingCourse) {
                await coursesAPI.update(editingCourse.course_id, courseData);
            } else {
                await coursesAPI.create(courseData);
            }
            setShowCreateModal(false);
            setEditingCourse(null);
            fetchInstructorCourses();
        } catch (err) {
            alert('Failed to save course');
            console.error(err);
        }
    };

    return (
        <div className="instructor-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1 className="dashboard-title"><span className="text-grad-green">Course</span> Management</h1>
                    <p className="dashboard-subtitle">Create, edit, and manage your courses</p>
                </div>
                <button className="add-course-btn" onClick={() => { setEditingCourse(null); setShowCreateModal(true); }}>
                    <Plus size={20} /> Add New Course
                </button>
            </div>

            <div className="dashboard-controls">
                <div className="search-wrapper">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Search courses by title, description, or category..."
                        className="search-input"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="dropdowns-group">
                    <select className="filter-select"><option>All Categories</option></select>
                    <select className="filter-select"><option>All Status</option></select>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading courses...</div>
            ) : (
                <div className="dashboard-list">
                    {courses.map(course => (
                        <CourseCard
                            key={course.course_id}
                            course={course}
                            variant="list"
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                    {courses.length === 0 && (
                        <div className="empty-state">
                            <p>No courses found. Create your first course!</p>
                        </div>
                    )}
                </div>
            )}

            {showCreateModal && (
                <CreateCourseModal
                    onClose={() => { setShowCreateModal(false); setEditingCourse(null); }}
                    onSave={handleCreateOrUpdate}
                    initialData={editingCourse}
                />
            )}
        </div>
    );
};

export default InstructorDashboard;
