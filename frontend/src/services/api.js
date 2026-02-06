const API_URL = import.meta.env.VITE_COURSES_API_URL || 'http://localhost:3000/api/courses';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const coursesAPI = {
  getCatalogue: async () => {
    const res = await fetch(`${API_URL}/catalogue`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch catalogue');
    return res.json();
  },

  getMyCourses: async () => {
    const res = await fetch(`${API_URL}/my-courses`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch my courses');
    return res.json();
  },

  getInstructorCourses: async () => {
    const res = await fetch(`${API_URL}/instructor`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch instructor courses');
    return res.json();
  },

  enroll: async (courseId) => {
    const res = await fetch(`${API_URL}/enroll`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ courseId })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Enrollment failed');
    }
    return res.json();
  },

  unenroll: async (courseId) => {
    const res = await fetch(`${API_URL}/enroll/${courseId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Unenrollment failed');
    return res.json();
  },

  createCourse: async (data) => {
    const res = await fetch(`${API_URL}/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create course');
    return res.json();
  },

  deleteCourse: async (courseId) => {
    const res = await fetch(`${API_URL}/${courseId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete course');
    return res.json();
  }
};
