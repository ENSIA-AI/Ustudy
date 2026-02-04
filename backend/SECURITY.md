SECURITY FEATURES IMPLEMENTED

1. DOUBLE TOKEN JWT SYSTEM
   - Access Token: 15 minutes expiration (short-lived)
   - Refresh Token: 7 days expiration (long-lived)
   - Both tokens include issuer validation ('ustudy')
   - Token type validation to prevent token confusion attacks

2. REFRESH TOKEN ROTATION
   - Old refresh token deleted immediately after use
   - Each new token pair gets a unique token family ID
   - Token family mismatch triggers full account lockout
   - Token reuse detection with automatic session termination

3. TOKEN SECURITY
   - Refresh tokens stored as SHA-256 hashes in database (never plaintext)
   - Avatar included in JWT to avoid database queries
   - Access token contains: id, name, fullname, email, avatar, userType
   - Subject claim set to user ID for additional validation

4. PASSWORD SECURITY
   - Bcrypt with 12 salt rounds (slower than 10, stronger security)
   - Minimum 8 characters password requirement
   - Email case-insensitive to prevent duplicate accounts

5. VALIDATION & SANITIZATION
   - Email format validation with regex
   - Password length validation
   - Avatar URL length limit (2048 chars)
   - Request body size limited to 10KB
   - SQL injection prevention via parameterized queries

6. ERROR HANDLING
   - Generic error messages to prevent user enumeration
   - 401 for authentication failures
   - 409 for duplicate email (prevents user enumeration via timing)
   - 403 for security violations (token reuse, family mismatch)

7. DATABASE SECURITY
   - Refresh tokens indexed by token_family and expires_at
   - Automatic token expiration via expires_at timestamp
   - Cascading delete on user removal
   - Email indexed with LOWER() for efficient case-insensitive lookups

8. SESSION MANAGEMENT
   - logout endpoint revokes single refresh token
   - logout-all endpoint revokes all tokens for all devices
   - Token family ensures attacker cannot use old tokens

9. ENVIRONMENT VALIDATION
   - All required environment variables checked at startup
   - JWT secrets must be at least 32 characters
   - Proper SSL configuration for database

10. API ENDPOINTS
    POST /api/auth/register - Create new account
    POST /api/auth/login - Login user
    POST /api/auth/refresh-token - Get new access token
    POST /api/auth/logout - Logout from one device
    POST /api/auth/logout-all - Logout from all devices
    POST /api/auth/update-avatar - Update user avatar (requires auth)

REQUEST/RESPONSE EXAMPLES

Register:
POST /api/auth/register
{
  "name": "john",
  "fullname": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response:
{
  "user": { id, name, fullname, email, avatar, userType },
  "accessToken": "...",
  "refreshToken": "..."
}

Refresh Token:
POST /api/auth/refresh-token
{
  "refreshToken": "old_refresh_token"
}

Response:
{
  "accessToken": "new_access_token",
  "refreshToken": "new_refresh_token"
}

MIGRATION INSTRUCTIONS
1. Run migrations/001_auth_setup.sql against your database
2. Create .env file from .env.example with proper values
3. Generate strong JWT secrets (minimum 32 characters)
