QUICK START GUIDE - COMMUNITIES & POSTS

INSTALLATION (5 minutes)

1. Backend Setup
   cd backend
   npm install multer

2. Database Setup
   psql -U postgres -d ustudy -f migrations/002_communities_posts.sql

3. Restart Backend
   npm start

BASIC USAGE

Create Community:
```javascript
import { communityAPI } from '@/services/forumAPI';

const community = await communityAPI.createCommunity({
  name: "ReactFans",
  description: "Community for React developers",
  interests: ["React", "JavaScript"],
  image: fileObject // optional
});
```

Create Post:
```javascript
import { postAPI } from '@/services/forumAPI';

const post = await postAPI.createPost({
  communityId: 1,
  title: "React Hooks Best Practices",
  textContent: "Here's a comprehensive guide on React Hooks...",
  image: fileObject // optional
});
```

Vote on Post:
```javascript
await postAPI.upvotePost(1);
```

Add Comment:
```javascript
await postAPI.addComment(1, "Great explanation!");
```

KEY FEATURES

✓ Communities with interests/tags
✓ Posts with optional images
✓ Voting system (upvote/downvote)
✓ Comments on posts
✓ Member management
✓ Automatic vote count updates
✓ 5MB image size limit
✓ Input validation and sanitization

API ENDPOINTS

Communities:
- POST /api/communities - Create
- GET /api/communities - List
- GET /api/communities/:id - Get details
- PUT /api/communities/:id - Update
- DELETE /api/communities/:id - Delete
- POST /api/communities/:id/join - Join
- POST /api/communities/:id/leave - Leave
- GET /api/communities/:id/members - List members

Posts:
- POST /api/posts - Create
- GET /api/posts/:postId - Get
- GET /api/posts/community/:id - List by community
- GET /api/posts/trending - Get trending
- PUT /api/posts/:postId - Update
- DELETE /api/posts/:postId - Delete
- POST /api/posts/:postId/upvote - Upvote
- POST /api/posts/:postId/downvote - Downvote
- POST /api/posts/:postId/comments - Add comment
- GET /api/posts/:postId/comments - Get comments
- PUT /api/posts/comments/:id - Update comment
- DELETE /api/posts/comments/:id - Delete comment

SIZE CONSTRAINTS

Community:
- Name: 3-50 chars
- Description: 10-500 chars
- Interests: 1-20

Post:
- Title: 5-255 chars
- Content: 10-10,000 chars

Comment:
- Content: 1-2,000 chars

Images:
- Max 5MB
- Types: JPEG, PNG, WebP, GIF

PERMISSION RULES

Communities:
✓ Anyone can view
✓ Logged-in users can create
✓ Creator can update/delete
✓ Members can post

Posts:
✓ Anyone can view
✓ Must join community to post
✓ Creator can edit/delete
✓ Anyone can vote/comment

Comments:
✓ Anyone can view
✓ Must be authenticated to comment
✓ Creator can edit/delete

COMMON ERRORS

"Must be a community member to post"
→ Join the community first: communityAPI.joinCommunity(id)

"Only post creator can delete"
→ Check if user.id === post.createdBy.id

"Community name already exists"
→ Use a different name

"Title must be between 5 and 255 characters"
→ Ensure title length within limits

TROUBLESHOOTING

Q: Image not uploading?
A: Check file size (< 5MB) and type (JPEG/PNG/WebP/GIF)

Q: Cannot create post in community?
A: Make sure you've joined the community first

Q: Upvote not working?
A: Ensure you're authenticated

Q: Comments not showing?
A: Check community ID and post ID are correct

PERFORMANCE TIPS

• Use pagination with limit/offset
• Cache trending posts
• Lazy load comments
• Debounce vote buttons
• Use useEffect cleanup for subscriptions

DOCUMENTATION

Full details:
→ /backend/API_DOCUMENTATION.md
→ /frontend/FORUMS_INTEGRATION.md
→ /backend/IMPLEMENTATION_SUMMARY.md

TESTING

curl -X GET http://localhost:3000/api/communities

curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer {token}" \
  -F "name=Test" \
  -F "description=A test community with enough characters" \
  -F "interests=[\"Test\"]"

curl -X POST http://localhost:3000/api/posts/1/upvote \
  -H "Authorization: Bearer {token}"

SUPPORT

For issues, check:
1. Database migration ran successfully
2. multer is installed
3. Authentication token is valid
4. Input validation constraints
5. User permissions
