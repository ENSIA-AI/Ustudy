const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const coursesAPI = {
  getAllCourses: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category && filters.category !== 'All') params.append('category', filters.category);
    if (filters.difficulty && filters.difficulty !== 'All') params.append('difficulty', filters.difficulty);
    if (filters.level && filters.level !== 'All') params.append('level', filters.level);
    if (filters.sort) params.append('sort', filters.sort);

    const res = await fetch(`${API_URL}/courses?${params.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch courses');
    return await res.json();
  },

  getInstructorCourses: async () => {
    const res = await fetch(`${API_URL}/courses/instructor`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch instructor courses');
    return await res.json();
  },

  getCourse: async (id) => {
    const res = await fetch(`${API_URL}/courses/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch course');
    return await res.json();
  },

  create: async (courseData) => {
    const res = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(courseData)
    });
    if (!res.ok) throw new Error('Failed to create course');
    return await res.json();
  },

  update: async (id, courseData) => {
    const res = await fetch(`${API_URL}/courses/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(courseData)
    });
    if (!res.ok) throw new Error('Failed to update course');
    return await res.json();
  },

  delete: async (id) => {
    const res = await fetch(`${API_URL}/courses/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete course');
    return await res.json();
  },

  getEnrolledCourses: async (userId) => {
    const res = await fetch(`${API_URL}/enrollments/${encodeURIComponent(userId)}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch enrolled courses');
    return await res.json();
  },

  enroll: async (courseId) => {
    const res = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ course_id: courseId })
    });
    if (!res.ok) throw new Error('Failed to enroll');
    return await res.json();
  },

  unenroll: async (courseId) => {
    const res = await fetch(`${API_URL}/enrollments`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      body: JSON.stringify({ course_id: courseId })
    });
    if (!res.ok) throw new Error('Failed to unenroll');
    return await res.json();
  },

  getAnalytics: async (courseId) => {
    const res = await fetch(`${API_URL}/courses/analytics/${courseId}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return await res.json();
  },

  getInterests: async () => {
    const res = await fetch(`${API_URL}/courses/interests`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch interests');
    return await res.json();
  }
};
