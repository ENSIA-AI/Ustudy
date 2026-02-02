FRONTEND JWT AUTHENTICATION SETUP

ENVIRONMENT VARIABLES
Add to frontend/.env:
VITE_API_URL=http://localhost:3000/api

Or use default: http://localhost:3000/api

USAGE EXAMPLES

1. AUTHENTICATION CONTEXT
Import in your app:
import { AuthProvider, useAuth } from '@/context/AuthContext';

Wrap app:
<AuthProvider>
  <App />
</AuthProvider>

2. LOGIN/REGISTER
import { useAuth } from '@/context/AuthContext';

function LoginComponent() {
  const { login, register } = useAuth();

  const handleLogin = async (email, password) => {
    try {
      const user = await login(email, password);
      console.log('Logged in:', user);
    } catch (err) {
      console.error('Login failed:', err.message);
    }
  };

  const handleRegister = async (name, fullname, email, password) => {
    try {
      const user = await register(name, fullname, email, password);
      console.log('Registered:', user);
    } catch (err) {
      console.error('Register failed:', err.message);
    }
  };
}

3. PROTECTED ROUTES
import { useAuth } from '@/context/AuthContext';

function ProtectedComponent() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;

  return <div>Welcome, {user.fullname}</div>;
}

4. API CALLS WITH AUTOMATIC TOKEN REFRESH
import { apiCall } from '@/services/apiClient';

async function fetchUserData() {
  try {
    const data = await apiCall('/some-protected-endpoint');
    console.log(data);
  } catch (err) {
    console.error('API error:', err.message);
  }
}

Features:
- Automatic token refresh on 401 errors
- Prevents token expiration with proactive refresh
- Automatic logout on invalid/expired session
- All requests include Authorization header

5. LOGOUT
import { useAuth } from '@/context/AuthContext';

function LogoutButton() {
  const { logout, logoutAllDevices } = useAuth();

  return (
    <>
      <button onClick={logout}>Logout This Device</button>
      <button onClick={logoutAllDevices}>Logout All Devices</button>
    </>
  );
}

6. UPDATE AVATAR
import { useAuth } from '@/context/AuthContext';

function AvatarUpload() {
  const { user, updateAvatar } = useAuth();

  const handleAvatarUpdate = async (avatarUrl) => {
    try {
      const updatedUser = await updateAvatar(avatarUrl);
      console.log('Avatar updated:', updatedUser);
    } catch (err) {
      console.error('Update failed:', err.message);
    }
  };

  return (
    <div>
      <img src={user.avatar} alt="Avatar" />
      <button onClick={() => handleAvatarUpdate('https://new-url.com/avatar.jpg')}>
        Update Avatar
      </button>
    </div>
  );
}

TOKEN STORAGE
- Access token stored in localStorage
- Refresh token stored in localStorage
- User data stored in localStorage
- Automatically cleared on logout/session expiration

SECURITY NOTES
- Access token: 15 minutes validity
- Refresh token: 7 days validity
- Token reuse detected and triggers full logout
- Automatic retry on token expiration
- Silent refresh before token expires
- Avatar included in token to avoid DB queries

ERROR HANDLING
- 401: Unauthorized - automatic refresh attempted
- 403: Security violation - all tokens revoked
- 409: Duplicate email
- 400/422: Validation errors
- Generic 500: Server error

BEST PRACTICES
1. Always use apiCall() for protected endpoints
2. Store sensitive data only in context/state, not in plain localStorage
3. Implement proper error boundaries
4. Show loading states during auth operations
5. Redirect to login on session expiration
6. Handle token refresh failures gracefully
