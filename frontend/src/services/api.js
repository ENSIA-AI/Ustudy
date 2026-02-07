import apiCall from './apiClient';

const COURSES_API_URL = import.meta.env.VITE_COURSES_API_URL || 'http://localhost:4000';

export const coursesAPI = {
  getCatalogue: async () => {
    return apiCall('/catalogue', {
      baseUrl: COURSES_API_URL
    });
  },

  getMyCourses: async () => {
    return apiCall('/my-courses', {
      baseUrl: COURSES_API_URL
    });
  },

  getInstructorCourses: async () => {
    return apiCall('/instructor', {
      baseUrl: COURSES_API_URL
    });
  },

  getEnrolledCourses: async (userId) => {
    return apiCall(`/enrollments/${userId}`, {
      baseUrl: COURSES_API_URL
    });
  },

  enroll: async (courseId) => {
    return apiCall('/enroll', {
      method: 'POST',
      baseUrl: COURSES_API_URL,
      body: JSON.stringify({ courseId })
    });
  },

  unenroll: async (courseId) => {
    return apiCall(`/enroll/${courseId}`, {
      method: 'DELETE',
      baseUrl: COURSES_API_URL
    });
  },

  createCourse: async (data) => {
    return apiCall('/', {
      method: 'POST',
      baseUrl: COURSES_API_URL,
      body: JSON.stringify(data)
    });
  },

  deleteCourse: async (courseId) => {
    return apiCall(`/${courseId}`, {
      method: 'DELETE',
      baseUrl: COURSES_API_URL
    });
  }
};

