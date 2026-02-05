import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import './CreateCourseModal.css';

const CreateCourseModal = ({ onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        difficulty: '',
        duration: '',
        price: 0,
        lessons: 0,
        thumbnail: '' // Optional image URL
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || '',
                description: initialData.description || '',
                category: initialData.category || '',
                difficulty: initialData.difficulty || '',
                duration: initialData.duration || '',
                price: initialData.price || 0,
                lessons: initialData.lessons || 0,
                thumbnail: initialData.thumbnail || ''
            });
        }
    }, [initialData]);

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

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSave(formData);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content create-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header-simple">
                    <h2>{initialData ? 'Edit Course' : 'Create New Course'}</h2>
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
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Duration <span className="req">*</span></label>
                            <input
                                type="text"
                                className={`form-input ${errors.duration ? 'error' : ''}`}
                                placeholder="e.g. 8 weeks"
                                value={formData.duration}
                                onChange={e => setFormData({ ...formData, duration: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Price ($)</label>
                            <input
                                type="number"
                                className="form-input"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Lessons <span className="req">*</span></label>
                            <input
                                type="number"
                                className={`form-input ${errors.lessons ? 'error' : ''}`}
                                value={formData.lessons}
                                onChange={e => setFormData({ ...formData, lessons: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Thumbnail URL</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="https://..."
                            value={formData.thumbnail}
                            onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}><X size={16} /> Cancel</button>
                        <button type="submit" className="btn-create"><Save size={16} /> {initialData ? 'Update Course' : 'Create Course'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateCourseModal;
