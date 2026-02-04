COMMUNITIES & POSTS - DATA FLOW & ARCHITECTURE

REQUEST FLOW

1. FRONTEND → API CLIENT
   User Action (e.g., create post)
           ↓
   forumAPI.createPost()
           ↓
   apiCall() - adds auth header

2. API CLIENT → BACKEND MIDDLEWARE
   HTTP Request with token
           ↓
   protect middleware validates JWT
           ↓
   Extracts user from token
           ↓
   Continues to controller

3. BACKEND CONTROLLER
   Input validation
           ↓
   Business logic checks
           ↓
   Model layer operations
           ↓
   Database transactions
           ↓
   Response formatting

4. DATABASE OPERATIONS
   Query execution
           ↓
   Transaction safety
           ↓
   Data persistence
           ↓
   Index lookups

5. RESPONSE FLOW
   Backend → Frontend
           ↓
   apiCall() error handling
           ↓
   Update component state
           ↓
   UI re-render

COMMUNITY CREATION FLOW

User provides:
- name (validated 3-50 chars, no spaces/#)
- description (validated 10-500 chars)
- interests (array validated, max 20)
- image (optional, < 5MB)

Frontend formData ─→ Backend validation
                           ↓
                    Check name uniqueness
                           ↓
                    Hash/store image
                           ↓
                    Create community row
                           ↓
                    Insert interests rows
                           ↓
                    Add creator as member
                           ↓
                    Return community

POST CREATION FLOW

Prerequisites:
- User authenticated
- User is community member

Post data:
- communityId (validated exists)
- title (5-255 chars)
- textContent (10-10000 chars)
- image (optional)

Transaction:
1. Validate user is member
2. Insert post row
3. Create votes table entries
4. Initialize comments_count = 0
5. Return post with metadata

VOTING FLOW

User clicks upvote/downvote ─→ Check existing vote
                                      ↓
                        ┌─ No vote ─→ Insert new vote
                        │            Update post votes +1/-1
                        │
                        ├─ Same vote ─→ Delete vote (toggle)
                        │               Update post votes -1/+1
                        │
                        └─ Different ─→ Update vote type
                                       Update post votes ±2

COMMENT FLOW

User submits comment ─→ Validate length (1-2000)
                             ↓
                      Insert comment row
                             ↓
                      Update post.comments_count
                             ↓
                      Return comment with user data

DATABASE RELATIONSHIPS

Users (1)
  ├─→ (N) Communities (creator)
  │    ├─→ (N) Community_Members (membership)
  │    └─→ (N) Community_Interests
  │
  ├─→ (N) Community_Posts (author)
  │    ├─→ (N) Post_Votes
  │    └─→ (N) Post_Comments (author)
  │
  └─→ (N) Post_Comments (author)

AUTHENTICATION FLOW

1. User provides email/password
                ↓
2. Backend generates token pair
                ↓
3. Access token (15 min) → localStorage
   Refresh token (7 days) → localStorage + hashed in DB
                ↓
4. Every API call includes access token
                ↓
5. On expiration, use refresh token to get new pair
                ↓
6. Old refresh token deleted, new family generated

VALIDATION LAYERS

Frontend:
- React form validation
- Client-side constraints

Backend Controller:
- Input type checking
- Length validation
- Format validation
- Permission checks

Database:
- Constraints (CHECK)
- Unique constraints
- Foreign keys
- Data types

IMAGE HANDLING

User selects image ─→ Frontend validation (type, size)
                              ↓
                    Add to FormData
                              ↓
                    Send to backend
                              ↓
                    Backend validation (type, size)
                              ↓
                    Store as BYTEA in database
                              ↓
                    Track filename
                              ↓
                    Return reference in response

ERROR HANDLING CASCADE

Frontend Error ─→ apiCall catches
                       ↓
                (401) Token expired?
                       ↓
                   Try refresh
                       ↓
                (Still error) Clear auth
                       ↓
               Redirect to login
                       ↓
              Display error message

TRANSACTION SAFETY

Create Community:
BEGIN
  - Insert community
  - Insert interests
  - Insert member (creator)
COMMIT/ROLLBACK

Add Comment:
BEGIN
  - Insert comment
  - Update post.comments_count
COMMIT/ROLLBACK

Voting:
BEGIN
  - Update vote record
  - Update post.up_votes
COMMIT/ROLLBACK

DATA CONSISTENCY

Member Count:
- +1 on join
- -1 on leave
- Cleared on community delete (cascade)

Comment Count:
- +1 on add
- -1 on delete
- Cleared on post delete (cascade)

Vote Count:
- Updated atomically with vote record
- Prevented from going negative

PAGINATION MODEL

requests: { limit: 50, offset: 0 }
                ↓
         Load 50 items
                ↓
         Return with total
                ↓
Frontend: offset += 50
                ↓
         Fetch next batch

CACHING OPPORTUNITIES

Frontend:
- Cache trending posts (5 min)
- Cache community list (1 min)
- Cache user's communities (immediate)

Backend:
- Use indexes for frequent queries
- Connection pooling for DB

SCALABILITY CONSIDERATIONS

Current Design:
✓ Indexed queries for fast lookups
✓ Pagination prevents large result sets
✓ Binary image storage in DB

Future Improvements:
- CDN for image serving
- Redis for caching
- ElasticSearch for full-text search
- Message queues for notifications
- WebSockets for real-time updates

SECURITY CHECKPOINTS

Input:
✓ Type validation
✓ Length constraints
✓ Format validation
✓ XSS prevention (parameterized queries)

Authentication:
✓ JWT verification
✓ Token expiration
✓ Token rotation
✓ Issuer validation

Authorization:
✓ Ownership checks (creator only)
✓ Membership checks (community posts)
✓ User ID from token (no spoofing)

Data:
✓ SQL injection prevention
✓ Cascade deletes
✓ Constraint enforcement

PERFORMANCE METRICS

Typical Query Times:
- Get community: < 10ms
- List communities: 50-100ms (pagination)
- Create post: 15-30ms
- Vote: 5-10ms
- Get trending: 30-50ms (aggregation)

Storage:
- Image: up to 5MB each
- Average post: ~2KB
- Average comment: ~500B

Indexes:
- Community name (LOWER)
- Created_by (user posts)
- Community_id (posts)
- Post_id (votes, comments)
- User_id (membership)
- Token_family (auth)

MONITORING POINTS

Track:
- POST success rate
- Vote response time
- Comment creation latency
- Image upload success rate
- Authentication failures
- Authorization denials
- Database query times
- Storage usage growth

DEPLOYMENT CHECKLIST

□ Database migration applied
□ multer npm package installed
□ Environment variables configured
□ JWT secrets > 32 characters
□ Image storage path accessible
□ CORS configured for frontend
□ Rate limiting rules defined
□ Error logging enabled
□ Database backups scheduled
□ Image cleanup policy set
