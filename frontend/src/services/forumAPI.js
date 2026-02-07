import { apiCall } from './apiClient';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const communityAPI = {
  createCommunity: async (formData) => {
    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('description', formData.description);
    fd.append('interests', JSON.stringify(formData.interests));
    fd.append('rules', formData.rules);
    if (formData.image) fd.append('image', formData.image);

    return apiCall('/communities', {
      method: 'POST',
      body: fd,
      headers: {}
    });
  },

  getCommunity: async (id) => {
    return apiCall(`/communities/${id}`);
  },

  listCommunities: async (limit = 50, offset = 0, search = "") => {
    let url = `/communities?limit=${limit}&offset=${offset}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return apiCall(url);
  },

  updateCommunity: async (id, updates) => {
    const fd = new FormData();
    if (updates.description) fd.append('description', updates.description);
    if (updates.rules) fd.append('rules', updates.rules);
    if (updates.interests) fd.append('interests', JSON.stringify(updates.interests));
    if (updates.image) fd.append('image', updates.image);

    return apiCall(`/communities/${id}`, {
      method: 'PUT',
      body: fd,
      headers: {}
    });
  },

  deleteCommunity: async (id) => {
    return apiCall(`/communities/${id}`, {
      method: 'DELETE'
    });
  },

  joinCommunity: async (id) => {
    return apiCall(`/communities/${id}/join`, {
      method: 'POST'
    });
  },

  leaveCommunity: async (id) => {
    return apiCall(`/communities/${id}/leave`, {
      method: 'POST'
    });
  },

  getMembers: async (id, limit = 50, offset = 0) => {
    return apiCall(`/communities/${id}/members?limit=${limit}&offset=${offset}`);
  },

  checkNameExists: async (name) => {
    return apiCall('/communities/check-unique', {
      method: 'POST',
      body: JSON.stringify({ name })
    });
  },

  getReports: async (id) => {
    return apiCall(`/communities/${id}/reports`);
  }
};

export const postAPI = {
  createPost: async (formData) => {
    const fd = new FormData();
    fd.append('communityId', formData.communityId);
    fd.append('title', formData.title);
    fd.append('textContent', formData.textContent);
    if (formData.image) fd.append('image', formData.image);

    return apiCall('/posts', {
      method: 'POST',
      body: fd,
      headers: {}
    });
  },

  getPost: async (postId) => {
    return apiCall(`/posts/${postId}`);
  },

  getPostsByCommunity: async (communityId, limit = 50, offset = 0) => {
    return apiCall(`/posts/community/${communityId}?limit=${limit}&offset=${offset}`);
  },

  getTrendingPosts: async (limit = 10) => {
    return apiCall(`/posts/trending?limit=${limit}`);
  },

  updatePost: async (postId, updates) => {
    const fd = new FormData();
    if (updates.title) fd.append('title', updates.title);
    if (updates.textContent) fd.append('textContent', updates.textContent);
    if (updates.image) fd.append('image', updates.image);

    return apiCall(`/posts/${postId}`, {
      method: 'PUT',
      body: fd,
      headers: {}
    });
  },

  deletePost: async (postId) => {
    return apiCall(`/posts/${postId}`, {
      method: 'DELETE'
    });
  },

  upvotePost: async (postId) => {
    return apiCall(`/posts/${postId}/upvote`, {
      method: 'POST'
    });
  },

  downvotePost: async (postId) => {
    return apiCall(`/posts/${postId}/downvote`, {
      method: 'POST'
    });
  },

  addComment: async (postId, textContent) => {
    return apiCall(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ textContent })
    });
  },

  getComments: async (postId, limit = 50, offset = 0) => {
    return apiCall(`/posts/${postId}/comments?limit=${limit}&offset=${offset}`);
  },

  updateComment: async (commentId, textContent) => {
    return apiCall(`/posts/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ textContent })
    });
  },

  deleteComment: async (commentId) => {
    return apiCall(`/posts/comments/${commentId}`, {
      method: 'DELETE'
    });
  },

  reportPost: async (postId) => {
    return apiCall(`/posts/${postId}/report`, {
      method: 'POST'
    });
  },

  reportComment: async (commentId) => {
    return apiCall(`/posts/comments/${commentId}/report`, {
      method: 'POST'
    });
  },

  deleteReport: async (reportId) => {
    return apiCall(`/posts/reports/${reportId}`, {
      method: 'DELETE'
    });
  },

  deleteCommentReport: async (reportId) => {
    return apiCall(`/posts/comments/reports/${reportId}`, {
      method: 'DELETE'
    });
  }
};

export default { communityAPI, postAPI };
