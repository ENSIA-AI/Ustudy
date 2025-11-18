import { useState } from "react";
import CourseCatalog from "./components/CourseCatalog";
import CourseManagement from "./components/CourseManagement";
import Button from "./components/button";
import "../styles/courses.css";

export function CoursesPage() {
  const [activeTab, setActiveTab] = useState("catalog");

  return (
    <div className="course-page">
      <div className="course-page__header">
        <h1>Course Hub</h1>
      </div>
      <p className="course-page__description">
        Discover, enroll, and manage your learning journey
      </p>

      <div className="course-page__tabs">
        <Button
          onClick={() => setActiveTab("catalog")}
          className={`course-page__tab-button${
            activeTab === "catalog" ? " course-page__tab-button--active" : ""
          }`}
        >
          Course Catalog
        </Button>
        <Button
          onClick={() => setActiveTab("management")}
          className={`course-page__tab-button${
            activeTab === "management" ? " course-page__tab-button--active" : ""
          }`}
        >
          Manage Courses
        </Button>
      </div>

      <div className="course-page__panel">
        {activeTab === "catalog" ? <CourseCatalog /> : <CourseManagement />}
      </div>
    </div>
  );
}

export default CoursesPage;
