import { useState, useEffect } from "react";
import "../../styles/courses/courses.css";
import { coursesAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export function CoursesPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("my-courses");
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [formTouched, setFormTouched] = useState({});

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");

  const [enrollSearch, setEnrollSearch] = useState("");
  const [enrollCat, setEnrollCat] = useState("All");
  const [enrollDiff, setEnrollDiff] = useState("All");
  const [enrollPrice, setEnrollPrice] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [instSearch, setInstSearch] = useState("");
  const [instCat, setInstCat] = useState("All");
  const [instStatus, setInstStatus] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);

  const isStudent = user?.userType === 'student';

  useEffect(() => {
    async function fetchData() {
      try {
        const { courses: all } = await coursesAPI.getAllCourses();
        setCourses(all);
        if (isStudent && user?.id) {
          const enrolled = await coursesAPI.getEnrolledCourses(user.id);
          setEnrolledCourses(enrolled);
        }
      } catch (e) {
        console.error("Failed to load data");
      }
    }
    fetchData();
  }, [user, isStudent]);

  useEffect(() => {
    if (!isStudent && activeTab === "my-courses") setActiveTab("enroll");
  }, [isStudent]);

  const filterCourses = (list, q, cat, diff, price) => {
    return list.filter(c => {
      const matchSearch = !q || c.title.toLowerCase().includes(q.toLowerCase()) || c.description.toLowerCase().includes(q.toLowerCase());
      const matchCat = cat === "All" || c.category === cat;
      const matchDiff = diff === "All" || c.difficulty === diff;
      const matchPrice = price === "All" || (price === "Free" && c.price === 0) || (price === "Paid" && c.price > 0);
      return matchSearch && matchCat && matchDiff && matchPrice;
    });
  };

  const filteredEnrolled = filterCourses(enrolledCourses, searchQuery, selectedCategory, selectedDifficulty, selectedPrice);
  const filteredCatalog = filterCourses(courses, enrollSearch, enrollCat, enrollDiff, enrollPrice);

  const filteredInstructor = courses.filter(c => {
    const matchSearch = !instSearch || c.title.toLowerCase().includes(instSearch.toLowerCase());
    const matchCat = instCat === "All" || c.category === instCat;
    const matchStatus = instStatus === "All" || c.status === instStatus;
    return matchSearch && matchCat && matchStatus;
  });

  const isEnrolled = (id) => enrolledCourses.some(c => c.id === id);

  const handleEnroll = async (course) => {
    if (!user) return;
    try {
      await coursesAPI.enroll(user.id, course.id);
      setEnrolledCourses(prev => [...prev, course]);
      setSelectedCourse(null);
    } catch { }
  };

  const handleUnenroll = async (id) => {
    if (!window.confirm('Unenroll from this course?')) return;
    try {
      await coursesAPI.unenroll(user.id, id);
      setEnrolledCourses(prev => prev.filter(c => c.id !== id));
    } catch { }
  };

  const validate = (name, val) => {
    if (name === 'title') return !val || val.length < 5 || val.length > 100 ? 'Title 5-100 chars' : '';
    if (name === 'description') return !val || val.length < 20 || val.length > 500 ? 'Desc 20-500 chars' : '';
    if (name === 'duration') return !val || val.length < 3 || val.length > 50 ? 'Duration 3-50 chars' : '';
    if (name === 'lessons') return !val || val < 1 || val > 200 ? 'Lessons 1-200' : '';
    if (name === 'price') return val === '' || val < 0 || val > 10000 ? 'Price 0-10000' : '';
    return '';
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormTouched(prev => ({ ...prev, [name]: true }));
    setFormErrors(prev => ({ ...prev, [name]: validate(name, value) }));
  };

  const submitCourse = async (e, mode) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const form = Object.fromEntries(data.entries());
    const errors = {};
    ['title', 'description', 'duration', 'lessons', 'price'].forEach(k => {
      const err = validate(k, form[k]);
      if (err) errors[k] = err;
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      ...form,
      lessons: parseInt(form.lessons),
      price: parseInt(form.price),
      thumbnail: form.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&h=360&fit=crop"
    };

    try {
      if (mode === 'create') {
        const res = await coursesAPI.create(payload);
        setCourses(prev => [...prev, res]);
        setShowCreateModal(false);
      } else {
        const res = await coursesAPI.update(editingCourse.id, payload);
        setCourses(prev => prev.map(c => c.id === res.id ? res : c));
        setEditingCourse(null);
      }
      alert(`Course ${mode}d successfully!`);
    } catch {
      alert(`Failed to ${mode} course`);
    }
  };

  const handleDelete = async () => {
    try {
      await coursesAPI.delete(deletingCourse.id);
      setCourses(prev => prev.filter(c => c.id !== deletingCourse.id));
      setDeletingCourse(null);
      alert('Course deleted!');
    } catch {
      alert('Failed to delete course');
    }
  };

  if (isStudent) {
    return (
      <div className="course-hub">
        <div className="course-hub__header">
          <h1 className="course-hub__title">Course Hub</h1>
          <p className="course-hub__subtitle">Discover, enroll, and manage your learning journey</p>
        </div>

        <div className="course-hub__tabs">
          <button onClick={() => setActiveTab("my-courses")} className={`course-hub__tab ${activeTab === "my-courses" ? "course-hub__tab--active" : ""}`}>My Courses</button>
          <button onClick={() => setActiveTab("enroll")} className={`course-hub__tab ${activeTab === "enroll" ? "course-hub__tab--active" : ""}`}>Enroll</button>
        </div>

        <div className="course-hub__content">
          {activeTab === "my-courses" ? (
            <div className="my-courses-section">
              <div className="section-header"><h2>My Enrolled Courses</h2></div>
              <div className="filters-row">
                <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  {["All", "Web Development", "Data Science", "Design", "Mobile Development", "Machine Learning", "DevOps"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={selectedDifficulty} onChange={(e) => setSelectedDifficulty(e.target.value)}>
                  {["All", "Beginner", "Intermediate", "Advanced"].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={selectedPrice} onChange={(e) => setSelectedPrice(e.target.value)}>
                  {["All", "Free", "Paid"].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <button onClick={() => { setSearchQuery(""); setSelectedCategory("All"); setSelectedDifficulty("All"); setSelectedPrice("All"); }}>Reset</button>
              </div>

              <div className="courses-grid">
                {filteredEnrolled.map(c => (
                  <div key={c.id} className="enrolled-course-card">
                    <img src={c.thumbnail} alt={c.title} />
                    <div className="course-content">
                      <h3>{c.title}</h3>
                      <p>{c.category}</p>
                      <button onClick={() => handleUnenroll(c.id)}>Unenroll</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="enroll-section">
              <div className="section-header"><h2>Browse Courses</h2></div>
              <div className="filters-row">
                <input type="text" placeholder="Search..." value={enrollSearch} onChange={(e) => setEnrollSearch(e.target.value)} />
                <select value={enrollCat} onChange={(e) => setEnrollCat(e.target.value)}>
                  {["All", "Web Development", "Data Science", "Design", "Mobile Development", "Machine Learning", "DevOps"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button onClick={() => { setEnrollSearch(""); setEnrollCat("All"); setEnrollDiff("All"); setEnrollPrice("All"); }}>Reset</button>
              </div>

              <div className="courses-grid">
                {filteredCatalog.map(c => (
                  <div key={c.id} className="catalog-course-card" onClick={() => setSelectedCourse(c)}>
                    <img src={c.thumbnail} alt={c.title} />
                    <div className="course-content">
                      <h3>{c.title}</h3>
                      <p>{c.instructor}</p>
                      <div className="course-footer">
                        <span>{c.price === 0 ? 'Free' : `$${c.price}`}</span>
                        {isEnrolled(c.id) ? <span>✓ Enrolled</span> : <button onClick={(e) => { e.stopPropagation(); handleEnroll(c); }}>Enroll</button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedCourse && (
                <div className="course-modal" onClick={() => setSelectedCourse(null)}>
                  <div className="course-modal__content" onClick={(e) => e.stopPropagation()}>
                    <button className="modal-close" onClick={() => setSelectedCourse(null)}>×</button>
                    <img src={selectedCourse.thumbnail} alt={selectedCourse.title} />
                    <h2>{selectedCourse.title}</h2>
                    <p>{selectedCourse.description}</p>
                    {isEnrolled(selectedCourse.id) ? <button disabled>✓ Already Enrolled</button> : <button onClick={() => handleEnroll(selectedCourse)}>Enroll Now</button>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="course-hub course-hub--instructor">
      <div className="course-hub__header">
        <h1>Course Management</h1>
        <button className="create-course-btn" onClick={() => setShowCreateModal(true)}>+ Create New Course</button>
      </div>

      <div className="instructor-controls">
        <div className="filters-row">
          <input type="text" placeholder="Search..." value={instSearch} onChange={(e) => setInstSearch(e.target.value)} />
          <select value={instCat} onChange={(e) => setInstCat(e.target.value)}>
            {["All", "Web Development", "Data Science", "Design", "Mobile Development", "Machine Learning", "DevOps"].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={instStatus} onChange={(e) => setInstStatus(e.target.value)}>
            {["All", "Draft", "Published", "Archived"].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="instructor-courses-grid">
        {filteredInstructor.map(c => (
          <div key={c.id} className="instructor-course-card">
            <img src={c.thumbnail} alt={c.title} />
            <div className="course-content">
              <h3>{c.title}</h3>
              <p>{c.status}</p>
              <div className="course-actions">
                <button onClick={() => setEditingCourse(c)}>Edit</button>
                <button onClick={() => setDeletingCourse(c)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(showCreateModal || editingCourse) && (
        <div className="course-modal" onClick={() => { setShowCreateModal(false); setEditingCourse(null); }}>
          <div className="course-modal__content course-modal__content--form" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowCreateModal(false); setEditingCourse(null); }}>×</button>
            <h2>{editingCourse ? 'Edit Course' : 'Create Course'}</h2>
            <form onSubmit={(e) => submitCourse(e, editingCourse ? 'update' : 'create')}>
              <div className="form-group">
                <label>Title</label>
                <input name="title" defaultValue={editingCourse?.title} onChange={handleFieldChange} required />
                {formErrors.title && <span className="error">{formErrors.title}</span>}
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" defaultValue={editingCourse?.description} onChange={handleFieldChange} required />
                {formErrors.description && <span className="error">{formErrors.description}</span>}
              </div>
              <div className="form-row">
                <select name="category" defaultValue={editingCourse?.category || ""} required>
                  <option value="">Category...</option>
                  {["Web Development", "Data Science", "Design", "Mobile Development", "Machine Learning", "DevOps"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select name="difficulty" defaultValue={editingCourse?.difficulty || ""} required>
                  <option value="">Difficulty...</option>
                  {["Beginner", "Intermediate", "Advanced"].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-row">
                <input name="duration" placeholder="Duration" defaultValue={editingCourse?.duration} onChange={handleFieldChange} required />
                <input name="lessons" type="number" placeholder="Lessons" defaultValue={editingCourse?.lessons} onChange={handleFieldChange} required />
              </div>
              <div className="form-row">
                <input name="price" type="number" placeholder="Price" defaultValue={editingCourse?.price} onChange={handleFieldChange} required />
                <select name="status" defaultValue={editingCourse?.status || "Published"} required>
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <input name="thumbnail" placeholder="Thumbnail URL" defaultValue={editingCourse?.thumbnail} />
              <div className="modal-actions">
                <button type="submit">{editingCourse ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCourse && (
        <div className="course-modal" onClick={() => setDeletingCourse(null)}>
          <div className="course-modal__content" onClick={(e) => e.stopPropagation()}>
            <h2>Delete Course?</h2>
            <p>Cannot be undone.</p>
            <button onClick={handleDelete}>Delete</button>
            <button onClick={() => setDeletingCourse(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursesPage;
