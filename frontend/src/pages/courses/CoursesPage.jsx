import React from 'react';
import { useAuth } from "../../context/AuthContext";
import CourseHub from "../../components/courses/StudentView/CourseHub";
import InstructorDashboard from "../../components/courses/InstructorView/InstructorDashboard";

export function CoursesPage() {
  const { user, loading } = useAuth();


  if (loading) {
    return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b1120', color: 'white' }}>Loading...</div>;
  }

  const isInstructor = user?.userType === 'instructor';


  if (isInstructor) {
    return <InstructorDashboard />;
  }

  return <CourseHub />;
}

export default CoursesPage;
