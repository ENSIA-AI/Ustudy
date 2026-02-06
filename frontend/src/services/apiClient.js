const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

let timeOffset = 0;

export const getServerTime = () => {
  return new Date(Date.now() + timeOffset);
};

const getTokens = () => {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  return { accessToken, refreshToken };
};

const setTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem("accessToken", accessToken);
  if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};

const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
};

const isTokenExpired = (token) => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now() + 60000;
};

const refreshAccessToken = async () => {
  const { refreshToken } = getTokens();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (!response.ok) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      window.location.href = '/login';
      return null;
    }

    const data = await response.json();
    setTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch (err) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    return null;
  }
};

export const apiCall = async (endpoint, options = {}) => {
  let { accessToken } = getTokens();

  if (accessToken && isTokenExpired(accessToken)) {
    accessToken = await refreshAccessToken();
    if (!accessToken) {
      throw new Error('Session expired. Please login again.');
    }
  }

  // Don't set Content-Type for FormData - browser will set it with boundary
  const headers = {};

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Merge with any custom headers (but don't override Content-Type for FormData)
  if (options.headers) {
    Object.keys(options.headers).forEach(key => {
      if (options.headers[key]) {
        headers[key] = options.headers[key];
      }
    });
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const serverDateHeader = response.headers.get('Date');
  if (serverDateHeader) {
    const serverDate = new Date(serverDateHeader);
    const clientDate = new Date();
    // Only update if it's a valid date and we haven't synced or it's a significant drift
    if (!isNaN(serverDate.getTime())) {
      timeOffset = serverDate.getTime() - clientDate.getTime();
    }
  }

  if (response.status === 401) {
    const errorData = await response.json();
    if (errorData.code === 'TOKEN_EXPIRED') {
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        return apiCall(endpoint, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': `Bearer ${newAccessToken}`,
            'Content-Type': 'application/json'
          }
        });
      }
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.href = '/login';
    throw new Error(errorData.error || 'Unauthorized');
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'API request failed');
  }

  return response.json();
};

export default apiCall;
