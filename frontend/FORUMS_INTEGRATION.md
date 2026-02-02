COMMUNITIES & POSTS INTEGRATION GUIDE

SETUP INSTRUCTIONS

1. DATABASE MIGRATION
Run the migration to create all tables:
psql -U postgres -d ustudy -f backend/migrations/002_communities_posts.sql

2. INSTALL MULTER (if not already installed)
npm install multer

3. BACKEND SETUP
The backend routes are already registered in src/index.js:
- POST /api/communities - Create community
- GET /api/communities - List communities
- POST /api/posts - Create post
- GET /api/posts/trending - Get trending posts
- etc.

FRONTEND INTEGRATION

Import the APIs:
import { communityAPI, postAPI } from '@/services/forumAPI';

Use with async/await:
const communities = await communityAPI.listCommunities();
const post = await postAPI.getPost(postId);

COMMUNITY WORKFLOW

1. List Communities
const communities = await communityAPI.listCommunities(50, 0);

2. Create Community
import { useAuth } from '@/context/AuthContext';

const { user } = useAuth();

if (!user) {
  redirect to login
}

const formData = {
  name: "ReactFans",
  description: "A community for React enthusiasts...",
  interests: ["React", "JavaScript"],
  image: fileObject (optional)
};

try {
  const community = await communityAPI.createCommunity(formData);
  console.log('Community created:', community);
} catch (err) {
  console.error('Error:', err.message);
}

3. Get Community Details
const community = await communityAPI.getCommunity(1);

4. Join Community
try {
  await communityAPI.joinCommunity(1);
  console.log('Joined community');
} catch (err) {
  if (err.message.includes('Already a member')) {
    console.log('Already member');
  }
}

5. Update Community (Creator Only)
const updates = {
  description: "Updated description",
  interests: ["React", "TypeScript"],
  image: fileObject (optional)
};

try {
  const updated = await communityAPI.updateCommunity(1, updates);
} catch (err) {
  if (err.message.includes('Only community creator')) {
    console.log('Permission denied');
  }
}

6. Get Community Members
const members = await communityAPI.getMembers(1, 50, 0);

POST WORKFLOW

1. Create Post
const postData = {
  communityId: 1,
  title: "React 18 Features",
  textContent: "Let's discuss...",
  image: fileObject (optional)
};

try {
  const post = await postAPI.createPost(postData);
} catch (err) {
  if (err.message.includes('Must be a community member')) {
    console.log('Join community first');
  }
}

2. Get Post
const post = await postAPI.getPost(1);

3. List Posts by Community
const posts = await postAPI.getPostsByCommunity(1, 50, 0);

4. Get Trending Posts
const trending = await postAPI.getTrendingPosts(10);

5. Vote on Post
try {
  const result = await postAPI.upvotePost(1);
  console.log(result.voteStatus); // 'upvoted' | 'removed'
} catch (err) {
  console.error('Voting failed:', err.message);
}

try {
  const result = await postAPI.downvotePost(1);
} catch (err) {
  console.error('Voting failed:', err.message);
}

6. Add Comment
try {
  const comment = await postAPI.addComment(1, "Great post!");
} catch (err) {
  console.error('Comment failed:', err.message);
}

7. Get Comments
const comments = await postAPI.getComments(1, 50, 0);

8. Update Comment (Creator Only)
try {
  const updated = await postAPI.updateComment(1, "Updated comment");
} catch (err) {
  console.error('Update failed:', err.message);
}

9. Delete Comment (Creator Only)
await postAPI.deleteComment(1);

REACT COMPONENT EXAMPLE

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { postAPI } from '@/services/forumAPI';

export function PostList({ communityId }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await postAPI.getPostsByCommunity(communityId);
        setPosts(data);
      } catch (err) {
        console.error('Failed to load posts:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [communityId]);

  const handleUpvote = async (postId) => {
    try {
      const result = await postAPI.upvotePost(postId);
      setPosts(posts.map(p =>
        p.id === postId ? { ...p, upVotes: result.upVotes } : p
      ));
    } catch (err) {
      console.error('Upvote failed:', err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>
          <h3>{post.title}</h3>
          <p>{post.textContent}</p>
          <p>Votes: {post.upVotes}</p>
          <button onClick={() => handleUpvote(post.id)}>Upvote</button>
        </div>
      ))}
    </div>
  );
}

FORM INTEGRATION

Use with existing frontend forms:

Step1BasicInfo.jsx - Community creation
- name: validated as 3-50 chars, no spaces/# ✓
- description: validated as 10-500 chars ✓
- image: handled as optional File ✓

Step2Categories.jsx - Community interests
- interests: validated as array, max 20 items ✓

PostFormModal.jsx - Post creation
- title: 5-255 characters ✓
- textContent: 10-10,000 characters ✓
- image: optional File, max 5MB ✓

ERROR HANDLING

All errors from API calls are thrown as Error objects.
Frontend can catch and display appropriately:

try {
  await postAPI.createPost(data);
} catch (err) {
  const errorMessage = err.message;
  
  if (errorMessage.includes('Must be a community member')) {
    showToast('Join the community first', 'error');
  } else if (errorMessage.includes('Title must be')) {
    showToast('Title too short or too long', 'error');
  } else if (errorMessage.includes('Community not found')) {
    showToast('Community deleted', 'error');
  } else {
    showToast('An error occurred', 'error');
  }
}

PERMISSION CHECKS

Frontend should verify permissions before enabling actions:

// Can update community?
const canUpdateCommunity = user?.id === community.createdBy;

// Can delete post?
const canDeletePost = user?.id === post.createdBy.id;

// Can edit comment?
const canEditComment = user?.id === comment.user.id;

PAGINATION

For list endpoints, use pagination:

const limit = 50;
let offset = 0;

const firstPage = await postAPI.getPostsByCommunity(communityId, limit, offset);
// Increment offset for next page
offset += limit;
const secondPage = await postAPI.getPostsByCommunity(communityId, limit, offset);

REAL-TIME UPDATES

For real-time features, consider adding WebSocket support or
implement polling with useEffect:

useEffect(() => {
  const interval = setInterval(async () => {
    const updated = await postAPI.getPost(postId);
    setPost(updated);
  }, 5000);

  return () => clearInterval(interval);
}, [postId]);

TESTING CURL COMMANDS

Create Community:
curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer {token}" \
  -F "name=TestCommunity" \
  -F "description=This is a test community description" \
  -F "interests=[\"Test\", \"Community\"]"

Create Post:
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer {token}" \
  -F "communityId=1" \
  -F "title=Test Post" \
  -F "textContent=This is a test post content that has enough characters"

Upvote Post:
curl -X POST http://localhost:3000/api/posts/1/upvote \
  -H "Authorization: Bearer {token}"

Add Comment:
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"textContent":"Great post!"}'

CONSTRAINTS SUMMARY

Size Limits:
- Images: 5MB max, JPEG/PNG/WebP/GIF
- Community name: 3-50 chars
- Community description: 10-500 chars
- Post title: 5-255 chars
- Post content: 10-10,000 chars
- Comments: 1-2,000 chars
- Interests: max 20 per community

Rate Limits (Recommended):
- 10 posts/hour/user
- 50 comments/hour/user
- 5 communities/day/user

Validation:
- All inputs trimmed before storage
- Case-insensitive uniqueness for community names
- Timestamp tracking for all entities
- Vote count prevents double-voting
- Comment counts kept in sync
