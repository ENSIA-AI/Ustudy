import { useMemo, useState, useCallback } from "react";
import CourseCard from "./CourseCard";
import CourseForm from "./CourseForm";
import SearchBar from "./SearchBar";
import Filters from "./Filters";
import Dialog from "./Dialog";
import AlertDialog from "./AlertDialog";
import Button from "./button";
import "../../styles/courses/courseManagement.css";

// Starter dataset keeps the demo lively without needing a backend.
const initialCourses = [
  {
    id: 1,
    title: "Modern React Fundamentals",
    description: "Master hooks, state management, and component patterns with practical examples.",
    category: "Web Development",
    difficulty: "Intermediate",
    duration: "8 weeks",
    price: 99,
    students: 320,
    rating: 4.6,
    status: "Published",
    lessons: 42,
    thumbnail: "https://source.unsplash.com/640x360/?react,javascript",
    createdAt: "2024-01-10",
    lastUpdated: "2024-08-05",
  },
  {
    id: 2,
    title: "Intro to Machine Learning",
    description: "Learn supervised and unsupervised learning with Python notebooks.",
    category: "Data Science",
    difficulty: "Beginner",
    duration: "10 weeks",
    price: 0,
    students: 540,
    rating: 4.8,
    status: "Published",
    lessons: 55,
    thumbnail: "https://source.unsplash.com/640x360/?ai,machine-learning",
    createdAt: "2023-11-02",
    lastUpdated: "2024-05-22",
  },
  {
    id: 3,
    title: "Advanced UI Design Systems",
    description: "Design scalable, accessible design systems with tokens and documentation.",
    category: "Design",
    difficulty: "Advanced",
    duration: "6 weeks",
    price: 149,
    students: 210,
    rating: 4.5,
    status: "Draft",
    lessons: 28,
    thumbnail: "https://source.unsplash.com/640x360/?design,ui",
    createdAt: "2024-06-15",
    lastUpdated: "2024-07-01",
  },
];

// Form helper for resets and new course creation.
const EMPTY_COURSE = {
  id: null,
  title: "",
  description: "",
  category: "",
  difficulty: "",
  duration: "",
  price: 0,
  students: 0,
  rating: 0,
  status: "Draft",
  lessons: 1,
  thumbnail: "",
  createdAt: "",
  lastUpdated: "",
};

const CATEGORIES = ["Web Development", "Data Science", "Design", "Product"];
const STATUSES = ["Draft", "Published", "Archived"];

const REQUIRED_FIELDS = [
  { key: "title", label: "Title" },
  { key: "description", label: "Description" },
  { key: "category", label: "Category" },
  { key: "difficulty", label: "Difficulty" },
  { key: "duration", label: "Duration" },
  { key: "lessons", label: "Lessons" },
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
      <p><strong>Status:</strong> {course.status}</p>
      <p><strong>Created:</strong> {course.createdAt}</p>
      <p><strong>Updated:</strong> {course.lastUpdated}</p>
    </div>
  );
}

function validateCourse(course) {
  for (const field of REQUIRED_FIELDS) {
    if (!course[field.key]) {
      alert(`${field.label} is required.`);
      return false;
    }
  }

  if (course.lessons <= 0) {
    alert("Lessons must be greater than zero.");
    return false;
  }

  return true;
}

export function CourseManagement() {
  const [courses, setCourses] = useState(initialCourses);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  
  const [dialogState, setDialogState] = useState({
    type: null,
    course: null,
    courseToDelete: null,
  });

  const [formData, setFormData] = useState({ ...EMPTY_COURSE });

  const filteredCourses = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query);
      const matchesCategory = !filterCategory || course.category === filterCategory;
      const matchesStatus = !filterStatus || course.status === filterStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [courses, searchQuery, filterCategory, filterStatus]);

  const openDialog = useCallback((type, course = null) => {
    setDialogState({ type, course, courseToDelete: null });
    if (course) {
      setFormData({ ...course });
    } else {
      setFormData({ ...EMPTY_COURSE });
    }
  }, []);

  const closeDialog = useCallback(() => {
    setDialogState({ type: null, course: null, courseToDelete: null });
    setFormData({ ...EMPTY_COURSE });
  }, []);

  const handleCreate = useCallback(() => {
    if (!validateCourse(formData)) return;
    
    const now = new Date().toISOString().slice(0, 10);
    const newCourse = {
      ...formData,
      id: Date.now(),
      students: Number(formData.students) || 0,
      rating: Number(formData.rating) || 0,
      price: Number(formData.price) || 0,
      lessons: Number(formData.lessons) || 1,
      status: "Draft",
      createdAt: now,
      lastUpdated: now,
    };
    
    setCourses((prev) => [newCourse, ...prev]);
    closeDialog();
    alert("Course created successfully.");
  }, [formData, closeDialog]);

  const handleUpdate = useCallback(() => {
    if (!validateCourse(formData)) return;
    
    const now = new Date().toISOString().slice(0, 10);
    const updatedCourse = { ...formData, lastUpdated: now };
    
    setCourses((prev) =>
      prev.map((course) => (course.id === updatedCourse.id ? updatedCourse : course))
    );
    closeDialog();
    alert("Course updated successfully.");
  }, [formData, closeDialog]);

  const handleDelete = useCallback(() => {
    if (!dialogState.courseToDelete) return;
    setCourses((prev) => prev.filter((course) => course.id !== dialogState.courseToDelete));
    closeDialog();
    alert("Course deleted.");
  }, [dialogState.courseToDelete, closeDialog]);

  const handleOpenDelete = useCallback((course) => {
    setDialogState({ type: "delete", course: null, courseToDelete: course.id });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilterCategory("");
    setFilterStatus("");
  }, []);

  const hasActiveFilters = filterCategory || filterStatus;

  return (
    <section className="course-management">
      <header className="course-management__header">
        <div>
          <h1>Course Management</h1>
          <p>Manage your catalog of learning experiences.</p>
        </div>
        <Button onClick={() => openDialog("create")}>+ Add course</Button>
      </header>

      <div className="course-management__controls">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <Filters
          categories={CATEGORIES}
          statuses={STATUSES}
          filterCategory={filterCategory}
          filterStatus={filterStatus}
          onCategoryChange={setFilterCategory}
          onStatusChange={setFilterStatus}
          onClear={handleClearFilters}
        />
      </div>

      <div className="course-management__summary">
        <span>{filteredCourses.length} courses</span>
        {hasActiveFilters && (
          <div className="active-filters">
            {filterCategory && (
              <span className="badge">
                Category: {filterCategory}
                <button onClick={() => setFilterCategory("")} aria-label="Clear category filter">
                  ×
                </button>
              </span>
            )}
            {filterStatus && (
              <span className="badge">
                Status: {filterStatus}
                <button onClick={() => setFilterStatus("")} aria-label="Clear status filter">
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {filteredCourses.length === 0 ? (
        <p className="course-management__empty">No courses match your criteria.</p>
      ) : (
        <div className="course-grid">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onView={() => openDialog("view", course)}
              onEdit={() => openDialog("edit", course)}
              onDelete={handleOpenDelete}
            />
          ))}
        </div>
      )}

      {dialogState.type === "create" && (
        <Dialog title="Create Course" onClose={closeDialog}>
          <CourseForm
            course={formData}
            onChange={setFormData}
            onSubmit={handleCreate}
            onCancel={closeDialog}
          />
        </Dialog>
      )}

      {dialogState.type === "edit" && (
        <Dialog title="Edit Course" onClose={closeDialog}>
          <CourseForm
            course={formData}
            onChange={setFormData}
            onSubmit={handleUpdate}
            onCancel={closeDialog}
            isEditing
          />
        </Dialog>
      )}

      {dialogState.type === "view" && dialogState.course && (
        <Dialog title={dialogState.course.title} onClose={closeDialog}>
          <CourseView course={dialogState.course} />
        </Dialog>
      )}

      {dialogState.type === "delete" && (
        <AlertDialog
          title="Delete course"
          message="Are you sure you want to delete this course? This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={closeDialog}
        />
      )}
    </section>
  );
}

export default CourseManagement;
