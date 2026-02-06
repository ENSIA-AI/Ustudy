import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { coursesAPI } from '../../../services/api';
import './CreateCourseModal.css';

const CreateCourseModal = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        difficulty: '',
        duration: '',
        price: 0,
        lessons: 0,
        thumbnail: '',
        driveLink: ''
    });

    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = 'Course Title is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.category) newErrors.category = 'Category is required';
        if (!formData.difficulty) newErrors.difficulty = 'Difficulty is required';
        if (!formData.duration.trim()) newErrors.duration = 'Duration is required';
        if (formData.lessons <= 0) newErrors.lessons = 'Lessons must be greater than 0';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validate()) {
            try {
                await coursesAPI.create(formData);
                onSuccess();
            } catch (err) {
                console.error('Failed to create course:', err);
            }
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content create-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header-simple">
                    <h2>Create New Course</h2>
                    <button className="close-btn-simple" onClick={onClose}><X size={20} /></button>
                </div>
                <p className="modal-instruction">Fill in the details to create a new course. All fields marked with * are required.</p>

                <form onSubmit={handleSubmit} className="create-form">
                    <div className="form-group">
                        <label>Course Title <span className="req">*</span></label>
                        <input
                            type="text"
                            className={`form-input ${errors.title ? 'error' : ''}`}
                            placeholder="e.g., Advanced Machine Learning with PyTorch"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                        />
                        {errors.title && <span className="error-msg">{errors.title}</span>}
                    </div>

                    <div className="form-group">
                        <label>Description <span className="req">*</span></label>
                        <textarea
                            className={`form-input textarea ${errors.description ? 'error' : ''}`}
                            placeholder="Provide a detailed description of the course..."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                        {errors.description && <span className="error-msg">{errors.description}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Category <span className="req">*</span></label>
                            <select
                                className={`form-input ${errors.category ? 'error' : ''}`}
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                            >
                                <option value="">Select category</option>
                                <option value="Development">Development</option>
                                <option value="Design">Design</option>
                                <option value="Business">Business</option>
                            </select>
                            {errors.category && <span className="error-msg">{errors.category}</span>}
                        </div>

                        <div className="form-group">
                            <label>Difficulty <span className="req">*</span></label>
                            <select
                                className={`form-input ${errors.difficulty ? 'error' : ''}`}
                                value={formData.difficulty}
                                onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
                            >
                                <option value="">Select difficulty</option>
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                            {errors.difficulty && <span className="error-msg">{errors.difficulty}</span>}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Duration <span className="req">*</span></label>
                            <input
                                type="text"
                                className={`form-input ${errors.duration ? 'error' : ''}`}
                                placeholder="e.g., 8 weeks"
                                value={formData.duration}
                                onChange={e => setFormData({ ...formData, duration: e.target.value })}
                            />
                            {errors.duration && <span className="error-msg">{errors.duration}</span>}
                        </div>

                        <div className="form-group">
                            <label>Lessons <span className="req">*</span></label>
                            <input
                                type="number"
                                className={`form-input ${errors.lessons ? 'error' : ''}`}
                                placeholder="0"
                                value={formData.lessons}
                                onChange={e => setFormData({ ...formData, lessons: parseInt(e.target.value) || 0 })}
                            />
                            {errors.lessons && <span className="error-msg">{errors.lessons}</span>}
                        </div>

                        <div className="form-group">
                            <label>Price ($)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="0"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Thumbnail URL</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="https://example.com/image.jpg"
                            value={formData.thumbnail}
                            onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Google Drive Link</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="https://drive.google.com/drive/folders/..."
                            value={formData.driveLink}
                            onChange={e => setFormData({ ...formData, driveLink: e.target.value })}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            <X size={18} /> Cancel
                        </button>
                        <button type="submit" className="btn-create">
                            <Save size={18} /> Create Course
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateCourseModal;
