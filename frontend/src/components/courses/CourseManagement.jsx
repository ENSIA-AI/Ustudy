import { useState, useEffect } from "react";
import CourseCard from "./CourseCard";
import CourseForm from "./CourseForm";
import "../../styles/courses/courseManagement.css";
import { coursesAPI } from "../../services/api";

const CATEGORIES = ["Web Development", "Data Science", "Design", "Product"];
const STATUSES = ["Draft", "Published", "Archived"];

const EMPTY_COURSE = {
  id: null, title: "", description: "", category: "", difficulty: "",
  duration: "", price: 0, students: 0, rating: 0, status: "Published",
  lessons: 1, thumbnail: "", driveLink: "", createdAt: "", lastUpdated: ""
};

const REQUIRED = [
  { k: "title", l: "Title" }, { k: "description", l: "Description" },
  { k: "category", l: "Category" }, { k: "difficulty", l: "Difficulty" },
  { k: "duration", l: "Duration" }, { k: "lessons", l: "Lessons" }
];

function validate(c) {
  for (const f of REQUIRED) {
    if (!c[f.k]) { alert(`${f.l} is required.`); return false; }
  }
  if (c.lessons <= 0) { alert("Lessons must be > 0."); return false; }
  return true;
}

export function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ type: null, course: null, delId: null });
  const [form, setForm] = useState({ ...EMPTY_COURSE });

  useEffect(() => {
    async function loadCourses() {
      try {
        setLoading(true);
        const { courses: data } = await coursesAPI.getAllCourses();
        setCourses(data);
      } catch (e) {
        console.error("Failed to load courses");
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, []);

  function getFiltered() {
    const q = search.toLowerCase();
    return courses.filter(c => {
      const matchSearch = c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      const matchCat = !catFilter || c.category === catFilter;
      const matchStatus = !statusFilter || (c.status || "Published") === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }

  function openDialog(type, c = null) {
    setDialog({ type, course: c, delId: null });
    setForm(c ? { ...c } : { ...EMPTY_COURSE });
  }

  function closeDialog() {
    setDialog({ type: null, course: null, delId: null });
    setForm({ ...EMPTY_COURSE });
  }

  async function handleCreate() {
    if (!validate(form)) return;
    try {
      const created = await coursesAPI.create(form);
      setCourses(prev => [created, ...prev]);
      closeDialog();
      alert("Course created.");
    } catch { alert("Failed to create course"); }
  }

  async function handleUpdate() {
    if (!validate(form)) return;
    try {
      const updated = await coursesAPI.update(form.id, form);
      setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
      closeDialog();
      alert("Course updated.");
    } catch { alert("Failed to update course."); }
  }

  async function handleDelete() {
    if (!dialog.delId) return;
    try {
      await coursesAPI.delete(dialog.delId);
      setCourses(prev => prev.filter(c => c.id !== dialog.delId));
      closeDialog();
      alert("Course deleted.");
    } catch { alert("Failed to delete course"); }
  }

  const filtered = getFiltered();

  return (
    <section className="course-management">
      <header className="course-management__header">
        <div><h1>Course Management</h1><p>Manage your catalog.</p></div>
        <button className="btn-primary" onClick={() => openDialog("create")}>+ Add course</button>
      </header>

      <div className="course-management__controls">
        <div className="search-box">
          <span>🔍</span>
          <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filters">
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
          </select>
          <button className="btn-secondary" onClick={() => { setCatFilter(""); setStatusFilter(""); }}>Clear</button>
        </div>
      </div>

      <div className="course-management__summary">
        <span>{filtered.length} courses</span>
        {(catFilter || statusFilter) && (
          <div className="active-filters">
            {catFilter && <span className="badge">{catFilter} <button onClick={() => setCatFilter("")}>×</button></span>}
            {statusFilter && <span className="badge">{statusFilter} <button onClick={() => setStatusFilter("")}>×</button></span>}
          </div>
        )}
      </div>

      {filtered.length === 0 ? <p className="course-management__empty">No courses found.</p> : (
        <div className="course-grid">
          {filtered.map(c => (
            <CourseCard key={c.id} course={c} onView={() => openDialog("view", c)} onEdit={() => openDialog("edit", c)}
              onDelete={(cc) => setDialog({ type: "delete", course: null, delId: cc.id })} />
          ))}
        </div>
      )}

      {(dialog.type === "create" || dialog.type === "edit") && (
        <div className="modal-overlay" onClick={closeDialog}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{dialog.type === "create" ? "Create Course" : "Edit Course"}</h2>
              <button className="close-btn" onClick={closeDialog}>✕</button>
            </div>
            <div className="modal-body">
              <CourseForm course={form} onChange={setForm} onSubmit={dialog.type === "create" ? handleCreate : handleUpdate} onCancel={closeDialog} isEditing={dialog.type === "edit"} />
            </div>
          </div>
        </div>
      )}

      {dialog.type === "view" && dialog.course && (
        <div className="modal-overlay" onClick={closeDialog}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{dialog.course.title}</h2>
              <button className="close-btn" onClick={closeDialog}>✕</button>
            </div>
            <div className="modal-body">
              <div className="course-view">
                <p><strong>Description:</strong> {dialog.course.description}</p>
                <p><strong>Category:</strong> {dialog.course.category}</p>
                <p><strong>Difficulty:</strong> {dialog.course.difficulty}</p>
                <p><strong>Duration:</strong> {dialog.course.duration}</p>
                <p><strong>Lessons:</strong> {dialog.course.lessons}</p>
                <p><strong>Students:</strong> {dialog.course.students}</p>
                <p><strong>Rating:</strong> {dialog.course.rating}</p>
                <p><strong>Status:</strong> {dialog.course.status || "Published"}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {dialog.type === "delete" && (
        <div className="modal-overlay" onClick={closeDialog}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete course</h2>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this course?</p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeDialog}>Cancel</button>
              <button className="btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CourseManagement;
