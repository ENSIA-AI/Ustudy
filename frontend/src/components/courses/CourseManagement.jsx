import { useMemo, useState, useCallback, useEffect } from "react";
import CourseCard from "./CourseCard";
import CourseForm from "./CourseForm";
import SearchBar from "./SearchBar";
import Filters from "./Filters";
import Dialog from "./Dialog";
import AlertDialog from "./AlertDialog";
import Button from "./button";
import "../../styles/courses/courseManagement.css";
import { coursesAPI } from "../../services/api";

const CATEGORIES = ["Web Development", "Data Science", "Design", "Product"];
const STATUSES = ["Draft", "Published", "Archived"];

const EMPTY_COURSE = {
  id: null, title: "", description: "", category: "", difficulty: "",
  duration: "", price: 0, students: 0, rating: 0, status: "Published",
  lessons: 1, thumbnail: "", createdAt: "", lastUpdated: ""
};

const REQUIRED = [
  { k: "title", l: "Title" }, { k: "description", l: "Description" },
  { k: "category", l: "Category" }, { k: "difficulty", l: "Difficulty" },
  { k: "duration", l: "Duration" }, { k: "lessons", l: "Lessons" }
];

function CourseView({ course }) {
  if (!course) return null;
  return (
    <div className="course-view">
      <p><strong>Description:</strong> {course.description}</p>
      <p><strong>Category:</strong> {course.category}</p>
      <p><strong>Difficulty:</strong> {course.difficulty}</p>
      <p><strong>Duration:</strong> {course.duration}</p>
      <p><strong>Lessons:</strong> {course.lessons}</p>
      <p><strong>Students:</strong> {course.students}</p>
      <p><strong>Rating:</strong> {course.rating}</p>
      <p><strong>Status:</strong> {course.status || "Published"}</p>
      <p><strong>Created:</strong> {course.created_at}</p>
      <p><strong>Updated:</strong> {course.updated_at}</p>
    </div>
  );
}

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
    (async () => {
      try {
        setLoading(true);
        const { courses: data } = await coursesAPI.getAllCourses();
        setCourses(data);
      } catch (e) {
        console.error("Failed to load courses");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return courses.filter(c => {
      const matchSearch = c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      const matchCat = !catFilter || c.category === catFilter;
      const matchStatus = !statusFilter || (c.status || "Published") === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [courses, search, catFilter, statusFilter]);

  const openDialog = useCallback((type, c = null) => {
    setDialog({ type, course: c, delId: null });
    setForm(c ? { ...c } : { ...EMPTY_COURSE });
  }, []);

  const closeDialog = useCallback(() => {
    setDialog({ type: null, course: null, delId: null });
    setForm({ ...EMPTY_COURSE });
  }, []);

  const handleCreate = useCallback(async () => {
    if (!validate(form)) return;
    try {
      const created = await coursesAPI.create(form);
      setCourses(prev => [created, ...prev]);
      closeDialog();
      alert("Course created.");
    } catch { alert("Failed to create course"); }
  }, [form, closeDialog]);

  const handleUpdate = useCallback(async () => {
    if (!validate(form)) return;
    try {
      const updated = await coursesAPI.update(form.id, form);
      setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
      closeDialog();
      alert("Course updated.");
    } catch { alert("Failed to update course."); }
  }, [form, closeDialog]);

  const handleDelete = useCallback(async () => {
    if (!dialog.delId) return;
    try {
      await coursesAPI.delete(dialog.delId);
      setCourses(prev => prev.filter(c => c.id !== dialog.delId));
      closeDialog();
      alert("Course deleted.");
    } catch { alert("Failed to delete course"); }
  }, [dialog.delId, closeDialog]);

  return (
    <section className="course-management">
      <header className="course-management__header">
        <div><h1>Course Management</h1><p>Manage your catalog.</p></div>
        <Button onClick={() => openDialog("create")}>+ Add course</Button>
      </header>

      <div className="course-management__controls">
        <SearchBar value={search} onChange={setSearch} />
        <Filters categories={CATEGORIES} statuses={STATUSES} filterCategory={catFilter} filterStatus={statusFilter}
          onCategoryChange={setCatFilter} onStatusChange={setStatusFilter} onClear={() => { setCatFilter(""); setStatusFilter(""); }} />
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

      {dialog.type === "create" && <Dialog title="Create Course" onClose={closeDialog}>
        <CourseForm course={form} onChange={setForm} onSubmit={handleCreate} onCancel={closeDialog} />
      </Dialog>}

      {dialog.type === "edit" && <Dialog title="Edit Course" onClose={closeDialog}>
        <CourseForm course={form} onChange={setForm} onSubmit={handleUpdate} onCancel={closeDialog} isEditing />
      </Dialog>}

      {dialog.type === "view" && dialog.course && <Dialog title={dialog.course.title} onClose={closeDialog}>
        <CourseView course={dialog.course} />
      </Dialog>}

      {dialog.type === "delete" && <AlertDialog title="Delete course" message="Are you sure?" confirmLabel="Delete" onConfirm={handleDelete} onCancel={closeDialog} />}
    </section>
  );
}

export default CourseManagement;
