
const API_URL = process.env.REACT_APP_COURSES_API_URL || 'http://localhost:4000';

export const coursesAPI = {
  getAllCourses: async () => {
    const res = await fetch(`${API_URL}/courses`); 
    if (!res.ok) throw new Error('Failed to fetch courses'); 
    return { courses: await res.json() }; 
  },
  getCourse: async (id) => {
    const res = await fetch(`${API_URL}/courses/${id}`); 
    if (!res.ok) throw new Error('Failed to fetch course'); 
    return { course: await res.json() }; 
  },
  create: async (courseData) => {
    const res = await fetch(`${API_URL}/courses`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify(courseData) 
    });
    if (!res.ok) throw new Error('Failed to create course'); 
    return await res.json(); 
  },
  update: async (id, courseData) => {
    const res = await fetch(`${API_URL}/courses/${id}`, { 
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify(courseData) 
    });
    if (!res.ok) throw new Error('Failed to update course'); 
    return await res.json(); 
  },
  delete: async (id) => {
    const res = await fetch(`${API_URL}/courses/${id}`, { method: 'DELETE' }); 
    if (!res.ok) throw new Error('Failed to delete course'); 
    return await res.json(); 
  },
  getEnrolledCourses: async (userEmail) => {
    const res = await fetch(`${API_URL}/enrollments/${encodeURIComponent(userEmail)}`);
    if (!res.ok) throw new Error('Failed to fetch enrolled courses');
    return await res.json();
  },
  enroll: async (userEmail, courseId) => {
    const res = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_email: userEmail, course_id: courseId })
    });
    if (!res.ok) throw new Error('Failed to enroll');
    return await res.json();
  },
  unenroll: async (userEmail, courseId) => {
    const res = await fetch(`${API_URL}/enrollments`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_email: userEmail, course_id: courseId })
    });
    if (!res.ok) throw new Error('Failed to unenroll');
    return await res.json();
  }
};

