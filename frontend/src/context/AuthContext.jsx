import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getTokens = () => {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  return { accessToken, refreshToken };
};

const setTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem("accessToken", accessToken);
  if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};

const clearTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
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

const refreshAccessToken = async (refreshToken) => {
  try {
    const response = await fetch(`${API_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (!response.ok) {
      clearTokens();
      return null;
    }

    const data = await response.json();
    setTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch (err) {
    clearTokens();
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    const { accessToken: savedAccessToken, refreshToken: savedRefreshToken } = getTokens();

    if (savedAccessToken) {
      const decoded = decodeToken(savedAccessToken);
      if (decoded && decoded.exp * 1000 > Date.now()) {
        setUser(decoded);
        setAccessToken(savedAccessToken);
      } else if (savedRefreshToken) {
        refreshAccessToken(savedRefreshToken).then((newToken) => {
          if (newToken) {
            const decoded = decodeToken(newToken);
            setUser(decoded);
            setAccessToken(newToken);
          } else {
            setUser(null);
          }
        });
      } else {
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  async function register(name, fullname, email, password, role) {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, fullname, email, password, role })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      const data = await response.json();
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      setAccessToken(data.accessToken);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async function login(email, password) {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      const data = await response.json();
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      setAccessToken(data.accessToken);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async function logout() {
    try {
      const { refreshToken } = getTokens();
      if (refreshToken && accessToken) {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ refreshToken })
        }).catch(() => { });
      }
    } finally {
      clearTokens();
      setUser(null);
      setAccessToken(null);
    }
  }

  async function logoutAllDevices() {
    try {
      if (accessToken) {
        await fetch(`${API_URL}/auth/logout-all`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }).catch(() => { });
      }
    } finally {
      clearTokens();
      setUser(null);
      setAccessToken(null);
    }
  }

  async function updateAvatar(avatarUrl) {
    try {
      const response = await fetch(`${API_URL}/auth/update-avatar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ avatar: avatarUrl })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      const data = await response.json();
      setTokens(data.accessToken, null);
      setUser(data.user);
      setAccessToken(data.accessToken);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  const getAuthHeaders = () => {
    return {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      accessToken,
      register,
      login,
      logout,
      logoutAllDevices,
      updateAvatar,
      getAuthHeaders,
      updateUser: (userData) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      },
      refreshAccessToken: () => refreshAccessToken(getTokens().refreshToken)
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
