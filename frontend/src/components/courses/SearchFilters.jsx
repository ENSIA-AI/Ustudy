import React from 'react';
import './SearchFilters.css';

const SearchFilters = ({
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedDifficulty,
    setSelectedDifficulty,
    activeTab,
    setActiveTab
}) => {
    return (
        <div className="search-filters-container">
            <div className="filter-row-top">
                <div className="search-input-wrapper">
                    <span className="search-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search courses..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="filter-search-input"
                    />
                </div>

                <div className="filter-dropdowns">
                    <div className="select-wrapper">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="filter-select"
                        >
                            <option value="All">All Categories</option>
                            <option value="Development">Development</option>
                            <option value="Business">Business</option>
                            <option value="Design">Design</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Science">Science</option>
                        </select>
                        <span className="select-arrow">▼</span>
                    </div>

                    <div className="select-wrapper">
                        <select
                            value={selectedDifficulty}
                            onChange={(e) => setSelectedDifficulty(e.target.value)}
                            className="filter-select"
                        >
                            <option value="All">All Levels</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                        <span className="select-arrow">▼</span>
                    </div>
                </div>
            </div>

            <div className="filter-row-bottom">
                <button
                    className={`filter-pill pill-all ${activeTab === 'All' ? 'active' : ''}`}
                    onClick={() => setActiveTab('All')}
                >
                    All Courses
                </button>
                <button
                    className={`filter-pill pill-bestseller ${activeTab === 'Bestsellers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('Bestsellers')}
                >
                    <span className="pill-icon">🏷️</span> Bestsellers
                </button>
                <button
                    className={`filter-pill pill-new ${activeTab === 'New' ? 'active' : ''}`}
                    onClick={() => setActiveTab('New')}
                >
                    <span className="pill-icon">📈</span> New
                </button>
                <button
                    className={`filter-pill pill-free ${activeTab === 'Free' ? 'active' : ''}`}
                    onClick={() => setActiveTab('Free')}
                >
                    Free Courses
                </button>
            </div>
        </div>
    );
};

export default SearchFilters;
