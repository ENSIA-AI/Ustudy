import { useMemo, useState, useEffect } from "react";
import "../../styles/courses/courseCatalog.css";
import { coursesAPI } from "../../services/api";

const categories = ["All Categories", "Web Development", "Design", "Machine Learning", "Data Science", "Mobile Development", "DevOps"];
const levels = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const sortOptions = ["Most Popular", "Newest", "Highest Rated", "Price: Low to High", "Price: High to Low"];

export default function CourseCatalog({ onEnroll, enrolledCourseIds = [] }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [level, setLevel] = useState("All Levels");
  const [sortBy, setSortBy] = useState("Most Popular");
  const [activeTab, setActiveTab] = useState("All Courses");
  const [wishlist, setWishlist] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
        const { courses: fetched } = await coursesAPI.getAllCourses();
        setCourses(fetched);
      } catch (error) {
        console.error("Failed to load courses");
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    let filtered = [...courses];

    if (search) {
      const lower = search.toLowerCase();
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(lower) ||
        (c.instructor && c.instructor.toLowerCase().includes(lower)) ||
        c.category.toLowerCase().includes(lower)
      );
    }

    if (category !== "All Categories") filtered = filtered.filter(c => c.category === category);
    if (level !== "All Levels") filtered = filtered.filter(c => c.difficulty === level);

    if (activeTab === "Bestsellers") filtered = filtered.filter(c => c.isBestseller);
    else if (activeTab === "New") filtered = filtered.filter(c => c.isNew);
    else if (activeTab === "Free Courses") filtered = filtered.filter(c => c.price === 0);

    if (sortBy === "Newest") filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    else if (sortBy === "Highest Rated") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sortBy === "Price: Low to High") filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === "Price: High to Low") filtered.sort((a, b) => b.price - a.price);
    else filtered.sort((a, b) => (b.students || 0) - (a.students || 0));

    return filtered;
  }, [courses, search, category, level, sortBy, activeTab]);

  const toggleWishlist = (id) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]);
  };

  const getCategoryColor = (cat) => {
    const colors = { "Web Development": "#4dd4e8", "Design": "#8b5cf6", "Machine Learning": "#8b5cf6", "Data Science": "#8b5cf6", "Mobile Development": "#4dd4e8", "DevOps": "#a3e635" };
    return colors[cat] || "#94a3b8";
  };

  const getDifficultyColor = (diff) => {
    const colors = { Beginner: "#a3e635", Intermediate: "#fbbf24", Advanced: "#8b5cf6" };
    return colors[diff] || "#94a3b8";
  };

  return (
    <section className="catalog">
      <div className="catalog-search-bar">
        <div className="search-icon">🔍</div>
        <input type="search" placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
      </div>

      <div className="catalog-filters">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="filter-select">
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="filter-select">
          {levels.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
          {sortOptions.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      <div className="catalog-tabs">
        {["All Courses", "Bestsellers", "New", "Free Courses"].map(tab => (
          <button key={tab} className={`catalog-tab ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>

      {filteredCourses.length === 0 ? (
        <div className="catalog-empty"><p>No courses match your filters.</p></div>
      ) : (
        <div className="catalog-grid">
          {filteredCourses.map(course => (
            <article key={course.id} className="course-card" onClick={() => setSelectedCourse(course)}>
              <div className="course-card-image">
                <img src={course.thumbnail} alt={course.title} />
                <div className="course-badges">
                  {course.price === 0 && <span className="badge badge-free">FREE</span>}
                  {course.isBestseller && <span className="badge badge-bestseller">Bestseller</span>}
                </div>
                <button type="button" className={`favorite-btn ${wishlist.includes(course.id) ? "active" : ""}`} onClick={(e) => { e.stopPropagation(); toggleWishlist(course.id); }}>
                  {wishlist.includes(course.id) ? "♥" : "♡"}
                </button>
                <div className="course-duration"><span className="duration-icon">🕐</span>{course.duration}</div>
              </div>
              <div className="course-card-content">
                <div className="course-tags">
                  <span className="tag tag-category" style={{ color: getCategoryColor(course.category) }}>{course.category}</span>
                  <span className="tag tag-difficulty" style={{ color: getDifficultyColor(course.difficulty) }}>{course.difficulty}</span>
                </div>
                <h3 className="course-title">{course.title}</h3>
                <p className="course-description">{course.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedCourse && (
        <div className="catalog-modal" onClick={() => setSelectedCourse(null)}>
          <div className="catalog-modal__content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="catalog-modal__close" onClick={() => setSelectedCourse(null)}>×</button>
            <img src={selectedCourse.thumbnail} alt={selectedCourse.title} />
            <h3>{selectedCourse.title}</h3>
            <p>{selectedCourse.description}</p>
            <p><strong>Instructor:</strong> {selectedCourse.instructor}</p>
            <p><strong>Difficulty:</strong> {selectedCourse.difficulty}</p>
            <p><strong>Lessons:</strong> {selectedCourse.lessons}</p>
            <p><strong>Students:</strong> {selectedCourse.students}</p>
            <p><strong>Rating:</strong> {selectedCourse.rating}</p>
            <p><strong>Duration:</strong> {selectedCourse.duration}</p>
            <p><strong>Category:</strong> {selectedCourse.category}</p>
            <p><strong>Price:</strong> {selectedCourse.price === 0 ? "Free" : `$${selectedCourse.price}`}</p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              {enrolledCourseIds.includes(selectedCourse.id) ? (
                <button type="button" className="modal-enrolled-btn" disabled style={{ background: "#334155", cursor: "not-allowed" }}>✓ Already Enrolled</button>
              ) : (
                <button type="button" className="modal-start-btn" onClick={() => { if (onEnroll) { onEnroll(selectedCourse); alert(`Successfully enrolled in ${selectedCourse.title}!`); setSelectedCourse(null); } }}>Enroll Now</button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
