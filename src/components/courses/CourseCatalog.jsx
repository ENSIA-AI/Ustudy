import { useMemo, useState } from "react";
import "../../styles/courses/courseCatalog.css";

const SAMPLE_COURSES = [
  {
    id: 1,
    title: "Full-Stack Web Development Bootcamp",
    instructor: "Sarah Johnson",
    category: "Web Development",
    difficulty: "Intermediate",
    price: 0,
    rating: 4.6,
    students: 2341,
    lessons: 48,
    duration: "16 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?code,programming",
    description: "Complete guide to modern web development with React Node is",
    isBestseller: true,
    isNew: false,
  },
  {
    id: 2,
    title: "UI/UX Design Fundamentals",
    instructor: "Michael Chen",
    category: "Design",
    difficulty: "Beginner",
    price: 0,
    rating: 4.8,
    students: 1890,
    lessons: 32,
    duration: "8 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?design,ui",
    description: "Learn design principles, user research, prototyping, and create",
    isBestseller: true,
    isNew: false,
  },
  {
    id: 3,
    title: "Advanced Machine Learning with PyTorch",
    instructor: "Dr. Emily Rodriguez",
    category: "Machine Learning",
    difficulty: "Advanced",
    price: 0,
    rating: 4.9,
    students: 1247,
    lessons: 56,
    duration: "12 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?ai,machine-learning",
    description: "Deep dive into neural networks, computer vision and NLP using",
    isBestseller: true,
    isNew: false,
  },
  {
    id: 4,
    title: "Python for Data Science",
    instructor: "David Kim",
    category: "Data Science",
    difficulty: "Beginner",
    price: 49,
    rating: 4.7,
    students: 3200,
    lessons: 40,
    duration: "10 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?python,data",
    description: "Master Python programming and data analysis with pandas",
    isBestseller: false,
    isNew: true,
  },
  {
    id: 5,
    title: "Mobile App Development with Flutter",
    instructor: "Lisa Wang",
    category: "Mobile Development",
    difficulty: "Intermediate",
    price: 79,
    rating: 4.5,
    students: 1567,
    lessons: 44,
    duration: "14 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?mobile,app",
    description: "Build cross-platform mobile apps with Flutter and Dart",
    isBestseller: false,
    isNew: false,
  },
  {
    id: 6,
    title: "DevOps and Cloud Computing",
    instructor: "James Taylor",
    category: "DevOps",
    difficulty: "Advanced",
    price: 99,
    rating: 4.6,
    students: 987,
    lessons: 36,
    duration: "12 weeks",
    thumbnail: "https://source.unsplash.com/640x360/?cloud,server",
    description: "Learn Docker, Kubernetes, AWS, and CI/CD pipelines",
    isBestseller: false,
    isNew: true,
  },
];

const categories = ["All Categories", "Web Development", "Design", "Machine Learning", "Data Science", "Mobile Development", "DevOps"];
const levels = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const sortOptions = ["Most Popular", "Newest", "Highest Rated", "Price: Low to High", "Price: High to Low"];

export default function CourseCatalog({ onEnroll, enrolledCourseIds = [] }) {
  const [courses] = useState(SAMPLE_COURSES);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [level, setLevel] = useState("All Levels");
  const [sortBy, setSortBy] = useState("Most Popular");
  const [activeTab, setActiveTab] = useState("All Courses");
  const [wishlist, setWishlist] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const filteredCourses = useMemo(() => {
    let filtered = [...courses];

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(searchLower) ||
          course.instructor.toLowerCase().includes(searchLower) ||
          course.category.toLowerCase().includes(searchLower)
      );
    }

    // Filter by category
    if (category !== "All Categories") {
      filtered = filtered.filter((course) => course.category === category);
    }

    // Filter by level
    if (level !== "All Levels") {
      filtered = filtered.filter((course) => course.difficulty === level);
    }

    // Filter by tab
    if (activeTab === "Bestsellers") {
      filtered = filtered.filter((course) => course.isBestseller);
    } else if (activeTab === "New") {
      filtered = filtered.filter((course) => course.isNew);
    } else if (activeTab === "Free Courses") {
      filtered = filtered.filter((course) => course.price === 0);
    }

    // Sort
    if (sortBy === "Newest") {
      filtered.sort((a, b) => b.id - a.id);
    } else if (sortBy === "Highest Rated") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "Price: Low to High") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === "Price: High to Low") {
      filtered.sort((a, b) => b.price - a.price);
    } else {
      // Most Popular (by students)
      filtered.sort((a, b) => b.students - a.students);
    }

    return filtered;
  }, [courses, search, category, level, sortBy, activeTab]);

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((courseId) => courseId !== id) : [...prev, id]
    );
  };

  const getCategoryColor = (cat) => {
    const colors = {
      "Web Development": "#4dd4e8",
      "Design": "#8b5cf6",
      "Machine Learning": "#8b5cf6",
      "Data Science": "#8b5cf6",
      "Mobile Development": "#4dd4e8",
      "DevOps": "#a3e635",
    };
    return colors[cat] || "#94a3b8";
  };

  const getDifficultyColor = (diff) => {
    const colors = {
      Beginner: "#a3e635",
      Intermediate: "#fbbf24",
      Advanced: "#8b5cf6",
    };
    return colors[diff] || "#94a3b8";
  };

  return (
    <section className="catalog">
      <div className="catalog-search-bar">
        <div className="search-icon">🔍</div>
        <input
          type="search"
          placeholder="Search courses, instructors, technologies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="catalog-filters">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="filter-select"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="filter-select"
        >
          {levels.map((lev) => (
            <option key={lev} value={lev}>
              {lev}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          {sortOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="catalog-tabs">
        <button
          className={`catalog-tab ${activeTab === "All Courses" ? "active" : ""}`}
          onClick={() => setActiveTab("All Courses")}
        >
          All Courses
        </button>
        <button
          className={`catalog-tab ${activeTab === "Bestsellers" ? "active" : ""}`}
          onClick={() => setActiveTab("Bestsellers")}
        >
          <span className="tab-icon">👑</span>
          Bestsellers
        </button>
        <button
          className={`catalog-tab ${activeTab === "New" ? "active" : ""}`}
          onClick={() => setActiveTab("New")}
        >
          <span className="tab-icon">📈</span>
          New
        </button>
        <button
          className={`catalog-tab ${activeTab === "Free Courses" ? "active" : ""}`}
          onClick={() => setActiveTab("Free Courses")}
        >
          Free Courses
        </button>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="catalog-empty">
          <p>No courses match your filters.</p>
        </div>
      ) : (
        <div className="catalog-grid">
          {filteredCourses.map((course) => (
            <article 
              key={course.id} 
              className="course-card"
              onClick={() => setSelectedCourse(course)}
            >
              <div className="course-card-image">
                <img src={course.thumbnail} alt={course.title} />
                <div className="course-badges">
                  {course.price === 0 && (
                    <span className="badge badge-free">FREE</span>
                  )}
                  {course.isBestseller && (
                    <span className="badge badge-bestseller">Bestseller</span>
                  )}
                </div>
                <button
                  type="button"
                  className={`favorite-btn ${
                    wishlist.includes(course.id) ? "active" : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(course.id);
                  }}
                  aria-label="Toggle favorite"
                >
                  {wishlist.includes(course.id) ? "♥" : "♡"}
                </button>
                <div className="course-duration">
                  <span className="duration-icon">🕐</span>
                  {course.duration}
                </div>
              </div>

              <div className="course-card-content">
                <div className="course-tags">
                  <span
                    className="tag tag-category"
                    style={{ color: getCategoryColor(course.category) }}
                  >
                    {course.category}
                  </span>
                  <span
                    className="tag tag-difficulty"
                    style={{ color: getDifficultyColor(course.difficulty) }}
                  >
                    {course.difficulty}
                  </span>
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
            <button
              type="button"
              className="catalog-modal__close"
              onClick={() => setSelectedCourse(null)}
            >
              ×
            </button>
            <img src={selectedCourse.thumbnail} alt={selectedCourse.title} />
            <h3>{selectedCourse.title}</h3>
            <p>{selectedCourse.description}</p>
            <p>
              <strong>Instructor:</strong> {selectedCourse.instructor}
            </p>
            <p>
              <strong>Difficulty:</strong> {selectedCourse.difficulty}
            </p>
            <p>
              <strong>Lessons:</strong> {selectedCourse.lessons}
            </p>
            <p>
              <strong>Students:</strong> {selectedCourse.students}
            </p>
            <p>
              <strong>Rating:</strong> {selectedCourse.rating}
            </p>
            <p>
              <strong>Duration:</strong> {selectedCourse.duration}
            </p>
            <p>
              <strong>Category:</strong> {selectedCourse.category}
            </p>
            <p>
              <strong>Price:</strong> {selectedCourse.price === 0 ? "Free" : `$${selectedCourse.price}`}
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              {enrolledCourseIds.includes(selectedCourse.id) ? (
                <button
                  type="button"
                  className="modal-enrolled-btn"
                  disabled
                  style={{ background: "#334155", cursor: "not-allowed" }}
                >
                  ✓ Already Enrolled
                </button>
              ) : (
                <button
                  type="button"
                  className="modal-start-btn"
                  onClick={() => {
                    if (onEnroll) {
                      onEnroll(selectedCourse);
                      alert(`Successfully enrolled in ${selectedCourse.title}!`);
                      setSelectedCourse(null);
                    }
                  }}
                >
                  Enroll Now
                </button>
              )}
              <button
                type="button"
                className="modal-google-drive-btn"
                onClick={() => {
                  const courseData = {
                    title: selectedCourse.title,
                    description: selectedCourse.description,
                    instructor: selectedCourse.instructor,
                    category: selectedCourse.category,
                    difficulty: selectedCourse.difficulty,
                    duration: selectedCourse.duration,
                    lessons: selectedCourse.lessons,
                    students: selectedCourse.students,
                    rating: selectedCourse.rating,
                    price: selectedCourse.price,
                    thumbnail: selectedCourse.thumbnail
                  };
                  
                  const courseText = `Course: ${courseData.title}\n\n` +
                    `Description: ${courseData.description}\n\n` +
                    `Instructor: ${courseData.instructor}\n` +
                    `Category: ${courseData.category}\n` +
                    `Difficulty: ${courseData.difficulty}\n` +
                    `Duration: ${courseData.duration}\n` +
                    `Lessons: ${courseData.lessons}\n` +
                    `Students: ${courseData.students}\n` +
                    `Rating: ${courseData.rating}\n` +
                    `Price: ${courseData.price === 0 ? "Free" : `$${courseData.price}`}\n`;
                  
                  const blob = new Blob([courseText], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${courseData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_course_details.txt`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  
                  alert("Course details saved! You can now upload this file to Google Drive.");
                }}
              >
                📁 Save to Google Drive
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
