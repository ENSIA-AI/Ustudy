COMMUNITIES & POSTS API DOCUMENTATION

BASE URL: http://localhost:3000/api

AUTHENTICATION:
All endpoints marked with [PROTECTED] require Authorization header:
Authorization: Bearer {accessToken}

COMMUNITIES ENDPOINTS

1. CREATE COMMUNITY [PROTECTED]
   POST /communities
   
   Body (multipart/form-data):
   {
     "name": "ReactFans",
     "description": "A community for React enthusiasts to share tips and projects.",
     "interests": ["React", "JavaScript", "Frontend Development"],
     "image": File (optional, max 5MB)
   }
   
   Validation:
   - name: 3-50 characters, no spaces, no #
   - description: 10-500 characters
   - interests: array of strings, max 20 items
   - image: JPEG, PNG, WebP, GIF, max 5MB
   
   Response (201):
   {
     "id": 1,
     "name": "ReactFans",
     "description": "...",
     "createdBy": 1,
     "interests": ["React", "JavaScript"],
     "createdAt": "2025-01-31T10:00:00Z"
   }

2. GET ALL COMMUNITIES
   GET /communities?limit=50&offset=0
   
   Query Parameters:
   - limit: 1-100 (default: 50)
   - offset: >= 0 (default: 0)
   
   Response (200):
   [
     {
       "id": 1,
       "name": "ReactFans",
       "description": "...",
       "createdBy": 1,
       "interests": [...],
       "membersCount": 100,
       "createdAt": "2025-01-31T10:00:00Z"
     }
   ]

3. GET COMMUNITY [OPTIONAL AUTH]
   GET /communities/:id
   
   Response (200):
   {
     "id": 1,
     "name": "ReactFans",
     "description": "...",
     "createdBy": 1,
     "interests": [...],
     "membersCount": 100,
     "createdAt": "2025-01-31T10:00:00Z",
     "updatedAt": "2025-01-31T11:00:00Z",
     "isMember": true (only if authenticated)
   }

4. UPDATE COMMUNITY [PROTECTED - CREATOR ONLY]
   PUT /communities/:id
   
   Body (multipart/form-data):
   {
     "description": "Updated description",
     "interests": ["React", "TypeScript"],
     "image": File (optional)
   }
   
   Restrictions:
   - Only community creator can update
   - Name cannot be changed
   - At least one interest required
   
   Response (200):
   {
     "id": 1,
     "name": "ReactFans",
     "description": "Updated description",
     "interests": ["React", "TypeScript"],
     "updatedAt": "2025-01-31T12:00:00Z"
   }

5. DELETE COMMUNITY [PROTECTED - CREATOR ONLY]
   DELETE /communities/:id
   
   Response (200):
   {
     "message": "Community deleted successfully"
   }

6. JOIN COMMUNITY [PROTECTED]
   POST /communities/:id/join
   
   Response (201):
   {
     "message": "Successfully joined community"
   }
   
   Errors:
   - 409: Already a member

7. LEAVE COMMUNITY [PROTECTED]
   POST /communities/:id/leave
   
   Restrictions:
   - Community creator cannot leave
   
   Response (200):
   {
     "message": "Successfully left community"
   }

8. GET COMMUNITY MEMBERS
   GET /communities/:id/members?limit=50&offset=0
   
   Response (200):
   [
     {
       "id": 1,
       "name": "john",
       "fullname": "John Doe",
       "avatar": "https://..."
     }
   ]

POSTS ENDPOINTS

1. CREATE POST [PROTECTED]
   POST /posts
   
   Body (multipart/form-data):
   {
     "communityId": 1,
     "title": "React 18 Features",
     "textContent": "Let's discuss the new features in React 18...",
     "image": File (optional, max 5MB)
   }
   
   Validation:
   - communityId: valid community ID
   - title: 5-255 characters
   - textContent: 10-10000 characters
   - image: JPEG, PNG, WebP, GIF, max 5MB
   - User must be community member
   
   Response (201):
   {
     "id": 1,
     "communityId": 1,
     "title": "React 18 Features",
     "textContent": "...",
     "upVotes": 0,
     "commentsCount": 0,
     "createdAt": "2025-01-31T10:00:00Z"
   }

2. GET POST [OPTIONAL AUTH]
   GET /posts/:postId
   
   Response (200):
   {
     "id": 1,
     "communityId": 1,
     "title": "React 18 Features",
     "textContent": "...",
     "createdBy": {
       "id": 1,
       "name": "john",
       "fullname": "John Doe",
       "avatar": "https://..."
     },
     "upVotes": 42,
     "commentsCount": 6,
     "userVote": "upvote" (only if authenticated),
     "createdAt": "2025-01-31T10:00:00Z",
     "updatedAt": "2025-01-31T10:00:00Z"
   }

3. GET POSTS BY COMMUNITY
   GET /posts/community/:communityId?limit=50&offset=0
   
   Response (200):
   [
     {
       "id": 1,
       "communityId": 1,
       "title": "...",
       "textContent": "...",
       "createdBy": {...},
       "upVotes": 42,
       "commentsCount": 6,
       "createdAt": "2025-01-31T10:00:00Z"
     }
   ]

4. GET TRENDING POSTS
   GET /posts/trending?limit=10
   
   Query Parameters:
   - limit: 1-50 (default: 10)
   
   Response (200):
   [
     {
       "id": 1,
       "communityId": 1,
       "communityName": "ReactFans",
       "title": "...",
       "textContent": "..." (first 200 chars),
       "createdBy": {...},
       "upVotes": 100,
       "commentsCount": 25,
       "createdAt": "2025-01-31T10:00:00Z"
     }
   ]

5. UPDATE POST [PROTECTED - CREATOR ONLY]
   PUT /posts/:postId
   
   Body (multipart/form-data):
   {
     "title": "Updated title",
     "textContent": "Updated content...",
     "image": File (optional)
   }
   
   Response (200):
   {
     "id": 1,
     "communityId": 1,
     "title": "Updated title",
     "textContent": "Updated content...",
     "upVotes": 42,
     "commentsCount": 6,
     "updatedAt": "2025-01-31T11:00:00Z"
   }

6. DELETE POST [PROTECTED - CREATOR ONLY]
   DELETE /posts/:postId
   
   Response (200):
   {
     "message": "Post deleted successfully"
   }

7. UPVOTE POST [PROTECTED]
   POST /posts/:postId/upvote
   
   Response (200):
   {
     "voteStatus": "upvoted" | "removed",
     "upVotes": 43
   }

8. DOWNVOTE POST [PROTECTED]
   POST /posts/:postId/downvote
   
   Response (200):
   {
     "voteStatus": "downvoted" | "removed",
     "upVotes": 41
   }

9. ADD COMMENT [PROTECTED]
   POST /posts/:postId/comments
   
   Body (application/json):
   {
     "textContent": "Great post!"
   }
   
   Validation:
   - textContent: 1-2000 characters
   
   Response (201):
   {
     "id": 1,
     "postId": 1,
     "userId": 1,
     "textContent": "Great post!",
     "createdAt": "2025-01-31T10:00:00Z"
   }

10. GET COMMENTS
    GET /posts/:postId/comments?limit=50&offset=0
    
    Response (200):
    [
      {
        "id": 1,
        "postId": 1,
        "userId": 1,
        "textContent": "Great post!",
        "user": {
          "id": 1,
          "name": "john",
          "fullname": "John Doe",
          "avatar": "https://..."
        },
        "createdAt": "2025-01-31T10:00:00Z",
        "updatedAt": "2025-01-31T10:00:00Z"
      }
    ]

11. UPDATE COMMENT [PROTECTED - CREATOR ONLY]
    PUT /posts/comments/:commentId
    
    Body (application/json):
    {
      "textContent": "Updated comment"
    }
    
    Response (200):
    {
      "id": 1,
      "postId": 1,
      "textContent": "Updated comment",
      "updatedAt": "2025-01-31T11:00:00Z"
    }

12. DELETE COMMENT [PROTECTED - CREATOR ONLY]
    DELETE /posts/comments/:commentId
    
    Response (200):
    {
      "message": "Comment deleted successfully"
    }

ERROR RESPONSES

400 Bad Request:
{
  "error": "Title must be between 5 and 255 characters"
}

401 Unauthorized:
{
  "error": "Not authenticated"
}

403 Forbidden:
{
  "error": "Only post creator can update"
}

404 Not Found:
{
  "error": "Post not found"
}

409 Conflict:
{
  "error": "Community name already exists"
}

500 Internal Server Error:
{
  "error": "Internal server error"
}

SIZE CONSTRAINTS

Images:
- Maximum 5MB per file
- Allowed formats: JPEG, PNG, WebP, GIF

Community:
- Name: 3-50 characters
- Description: 10-500 characters
- Max 20 interests

Post:
- Title: 5-255 characters
- Content: 10-10,000 characters
- Max 1 image per post

Comment:
- Content: 1-2,000 characters

VOTING SYSTEM

Upvote behavior:
- If user hasn't voted: +1 vote
- If user already upvoted: -1 vote (remove)
- If user downvoted: +2 votes (switch)

Downvote behavior:
- If user hasn't voted: -1 vote
- If user already downvoted: +1 vote (remove)
- If user upvoted: -2 votes (switch)

RATE LIMITING

Recommended implementation:
- 10 posts per hour per user
- 50 comments per hour per user
- 5 communities per day per user
