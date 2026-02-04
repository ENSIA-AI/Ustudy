DOUBLE TOKEN JWT AUTHENTICATION SYSTEM

SETUP INSTRUCTIONS

1. DATABASE SETUP
Run schema.sql to create tables:
psql -U postgres -d ustudy -f schema.sql

2. ENVIRONMENT SETUP
Copy .env.example to .env and fill in values:
cp .env.example .env

Generate secure JWT secrets (min 32 chars):
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

3. DEPENDENCIES
All dependencies already included in package.json:
- jsonwebtoken (JWT signing/verification)
- bcrypt (password hashing)
- crypto (built-in for token hashing)

4. INSTALL & RUN
npm install
npm start (or npm run dev with nodemon)

ARCHITECTURE

Token Types:
┌─ Access Token (15 min) ───────┐
│ - Short-lived               │
│ - Contains user data        │
│ - Includes avatar          │
│ - Used for API requests    │
└─────────────────────────────┘

┌─ Refresh Token (7 days) ──────┐
│ - Long-lived                │
│ - Stored as SHA256 hash    │
│ - Rotated on each refresh  │
│ - Has token family ID      │
└─────────────────────────────┘

Security Features:
✓ Token rotation - prevents replay attacks
✓ Token family validation - detects stolen tokens
✓ Token reuse detection - immediate account lockdown
✓ Password hashing with bcrypt 12 rounds
✓ Email validation and case-insensitive uniqueness
✓ Input validation and sanitization
✓ SQL injection prevention via parameterized queries
✓ Rate limiting ready (middleware can be added)
✓ CORS configured
✓ Request body size limited to 10KB
✓ Secure token storage in database

API ENDPOINTS

POST /api/auth/register
Body: { name, fullname, email, password }
Response: { user, accessToken, refreshToken }
Status: 201

POST /api/auth/login
Body: { email, password }
Response: { user, accessToken, refreshToken }
Status: 200

POST /api/auth/refresh-token
Body: { refreshToken }
Response: { accessToken, refreshToken }
Status: 200

POST /api/auth/logout (requires auth)
Body: { refreshToken }
Response: { message }
Status: 200

POST /api/auth/logout-all (requires auth)
Body: {}
Response: { message }
Status: 200

POST /api/auth/update-avatar (requires auth)
Body: { avatar }
Response: { message, user, accessToken }
Status: 200

TOKEN PAYLOAD STRUCTURE

Access Token:
{
  "id": 1,
  "name": "john",
  "fullname": "John Doe",
  "email": "john@example.com",
  "avatar": "https://...",
  "userType": "student",
  "tokenType": "access",
  "iss": "ustudy",
  "sub": "1",
  "iat": 1234567890,
  "exp": 1234569690
}

Refresh Token:
{
  "id": 1,
  "tokenFamily": "abc123...",
  "iss": "ustudy",
  "sub": "1",
  "iat": 1234567890,
  "exp": 1234654290
}

DATABASE SCHEMA

users table:
- id: SERIAL PRIMARY KEY
- name: VARCHAR(255) NOT NULL
- fullname: VARCHAR(255) NOT NULL
- email: VARCHAR(255) UNIQUE NOT NULL
- password: VARCHAR(255) NOT NULL (bcrypt hash)
- avatar: TEXT
- bio: TEXT
- location: VARCHAR(255)
- country: VARCHAR(255)
- rating: NUMERIC(2,1)
- USER_TYPE: VARCHAR(50)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

refresh_tokens table:
- id: SERIAL PRIMARY KEY
- user_id: INTEGER FK users(id) ON DELETE CASCADE
- token_hash: VARCHAR(64) UNIQUE NOT NULL (SHA256)
- token_family: VARCHAR(32) NOT NULL
- expires_at: TIMESTAMP NOT NULL
- created_at: TIMESTAMP

MIDDLEWARE

protect middleware validates access token:
- Checks Authorization header format
- Verifies JWT signature
- Validates issuer and token type
- Sets req.user with decoded payload
- Returns 401 on validation failure

FLOW DIAGRAMS

Login Flow:
1. User submits email + password
2. Backend hashes password with bcrypt 12 rounds
3. Compares with stored hash
4. On match: generate tokens
5. Create refresh_tokens DB entry
6. Return both tokens to client

Refresh Flow:
1. Client sends refresh token
2. Backend hashes token with SHA256
3. Queries database for matching token_hash
4. Validates token family
5. Deletes old token (rotation)
6. Generates new token pair with new family ID
7. Returns new tokens

Token Reuse Detection:
1. Client uses old refresh token again
2. Backend tries to find token in DB
3. Token not found (already deleted)
4. Backend deletes ALL user refresh tokens
5. Forces full logout from all devices

PRODUCTION RECOMMENDATIONS

1. Use environment variables for all secrets
2. Set JWT_SECRET to very strong random string (>64 chars)
3. Enable HTTPS/TLS only
4. Add rate limiting to login/register endpoints
5. Implement CSRF protection
6. Add request logging and monitoring
7. Use secure cookies for tokens instead of localStorage
8. Implement device fingerprinting
9. Add 2FA for sensitive operations
10. Regular security audits

TESTING

Example cURL commands:

Register:
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"john","fullname":"John Doe","email":"john@example.com","password":"SecurePass123"}'

Login:
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123"}'

Refresh Token:
curl -X POST http://localhost:3000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"..."}'

Protected Endpoint (example):
curl -H "Authorization: Bearer $ACCESS_TOKEN" \
  http://localhost:3000/api/protected

TROUBLESHOOTING

Token Expired:
- Frontend should use refresh endpoint
- Both tokens can expire
- After 7 days, user must login again

Token Reuse Detected:
- User logged out from all devices
- Must login again
- Indicates potential security breach

Invalid Token Type:
- Ensure you're using access token, not refresh token
- Refresh token is only for /refresh-token endpoint

Email Already Exists:
- Check database directly
- Can delete user or use different email

Database Connection Error:
- Check .env variables
- Verify database is running
- Check connection string

MIGRATION FROM OLD SYSTEM

If migrating from previous auth:
1. Create new tables with schema.sql
2. Implement new endpoints alongside old ones
3. Update frontend to use new endpoints
4. Gradually migrate user sessions
5. Remove old auth endpoints after migration complete

FILE STRUCTURE

backend/
├── src/
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── config/
│   │   └── db.js
│   └── index.js
├── schema.sql
├── .env.example
└── SECURITY.md
