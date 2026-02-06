import { useMemo, useState, useCallback, useEffect } from "react";
import CourseCard from "./CourseCard";
import CourseForm from "./CourseForm";
import SearchBar from "./SearchBar";
import CourseDetailModal from "./CourseDetailModal";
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
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ type: null, course: null, delId: null });
  const [form, setForm] = useState({ ...EMPTY_COURSE });
  const [selectedCourse, setSelectedCourse] = useState(null);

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
      const matchCat = catFilter === "All" || c.category === catFilter;
      const matchStatus = statusFilter === "All" || (c.status || "Published") === statusFilter;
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
    setSelectedCourse(null);
  }, []);

  const handleCreate = useCallback(async () => {
    if (!validate(form)) return;
    try {
      const created = await coursesAPI.create(form);
      setCourses(prev => [created, ...prev]);
      closeDialog();
    } catch { alert("Failed to create course"); }
  }, [form, closeDialog]);

  const handleUpdate = useCallback(async () => {
    if (!validate(form)) return;
    try {
      const updated = await coursesAPI.update(form.id, form);
      setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
      closeDialog();
    } catch { alert("Failed to update course."); }
  }, [form, closeDialog]);

  const handleDelete = useCallback(async (id) => {
    const targetId = id || dialog.delId;
    if (!targetId) return;
    try {
      await coursesAPI.delete(targetId);
      setCourses(prev => prev.filter(c => c.id !== targetId));
      closeDialog();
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

        <div className="filter-controls" style={{ display: 'flex', gap: '1rem' }}>
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="filter-select" style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select" style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}>
            <option value="All">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="course-management__summary">
        <span>{filtered.length} courses</span>
      </div>

      {loading ? (
        <div className="loading-message">Loading your courses...</div>
      ) : filtered.length === 0 ? (
        <p className="course-management__empty">No courses found.</p>
      ) : (
        <div className="course-grid">
          {filtered.map(c => (
            <div key={c.id} className="course-card-wrapper">
              <CourseCard
                course={c}
                onView={() => setSelectedCourse(c)}
                onEdit={() => openDialog("edit", c)}
                onDelete={(cc) => setDialog({ type: "delete", course: null, delId: cc.id })}
              />
            </div>
          ))}
        </div>
      )}

      {dialog.type === "create" && <Dialog title="Create Course" onClose={closeDialog}>
        <CourseForm course={form} onChange={setForm} onSubmit={handleCreate} onCancel={closeDialog} />
      </Dialog>}

      {dialog.type === "edit" && <Dialog title="Edit Course" onClose={closeDialog}>
        <CourseForm course={form} onChange={setForm} onSubmit={handleUpdate} onCancel={closeDialog} isEditing />
      </Dialog>}

      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onRemove={handleDelete}
        />
      )}

      {dialog.type === "delete" && <AlertDialog title="Delete course" message="Are you sure?" confirmLabel="Delete" onConfirm={() => handleDelete()} onCancel={closeDialog} />}
    </section>
  );
}

export default CourseManagement;
