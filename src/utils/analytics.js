// Analytics Helper Functions
// Calculate analytics data from courses array

/**
 * Calculate analytics for instructor
 * @param {Array} courses - Array of course objects
 * @returns {Object} Analytics data
 */
export function calculateInstructorAnalytics(courses) {
  if (!courses || courses.length === 0) {
    return {
      totalCourses: 0,
      totalStudents: 0,
      totalViews: 0,
      courses: []
    };
  }

  // Calculate total students across all courses
  const totalStudents = courses.reduce((sum, course) => {
    const enrolled = Array.isArray(course.studentsEnrolled) 
      ? course.studentsEnrolled.length 
      : (course.students || 0);
    return sum + enrolled;
  }, 0);

  // Calculate total views
  const totalViews = courses.reduce((sum, course) => {
    return sum + (course.views || 0);
  }, 0);

  // Calculate per-course analytics
  const courseAnalytics = courses.map(course => {
    const enrolled = Array.isArray(course.studentsEnrolled) 
      ? course.studentsEnrolled.length 
      : (course.students || 0);
    const views = course.views || 0;
    const engagement = views > 0 ? ((enrolled / views) * 100).toFixed(1) : '0';

    return {
      id: course._id || course.id,
      title: course.title,
      enrolled: enrolled,
      views: views,
      engagement: engagement
    };
  });

  return {
    totalCourses: courses.length,
    totalStudents: totalStudents,
    totalViews: totalViews,
    courses: courseAnalytics
  };
}

/**
 * Calculate analytics for student
 * @param {Array} courses - Array of enrolled courses
 * @returns {Object} Analytics data
 */
export function calculateStudentAnalytics(courses) {
  if (!courses || courses.length === 0) {
    return {
      enrolledCourses: 0,
      totalLessons: 0,
      categories: []
    };
  }

  const totalLessons = courses.reduce((sum, course) => {
    return sum + (course.lessons || 0);
  }, 0);

  const categories = [...new Set(courses.map(c => c.category).filter(Boolean))];

  return {
    enrolledCourses: courses.length,
    totalLessons: totalLessons,
    categories: categories
  };
}

