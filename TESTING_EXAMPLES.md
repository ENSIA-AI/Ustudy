TESTING & EXAMPLES - COMMUNITIES & POSTS

CURL TESTING EXAMPLES

Authentication (Get Token First)

Register:
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "john",
    "fullname": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'

Response:
{
  "user": {...},
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}

COMMUNITY TESTS

1. Create Community with Image

curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "name=ReactFans" \
  -F "description=A community for React enthusiasts to share tips and projects." \
  -F "interests=[\"React\", \"JavaScript\", \"Frontend\"]" \
  -F "image=@/path/to/image.jpg"

Expected: 201
{
  "id": 1,
  "name": "ReactFans",
  "description": "...",
  "createdBy": 1,
  "interests": ["React", "JavaScript", "Frontend"],
  "createdAt": "2025-01-31T10:00:00Z"
}

2. Create Community (Invalid Name - Too Short)

curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "name=RX" \
  -F "description=A community for React enthusiasts to share tips."

Expected: 400
{
  "error": "Name must be between 3 and 50 characters"
}

3. Create Community (Name with Space - Invalid)

curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "name=React Fans" \
  -F "description=A community for React enthusiasts to share tips and projects."

Expected: 400
{
  "error": "Name cannot contain spaces or #"
}

4. Create Community (Duplicate Name)

curl -X POST http://localhost:3000/api/communities \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "name=ReactFans" \
  -F "description=Another description for testing"

Expected: 409
{
  "error": "Community name already exists"
}

5. List All Communities

curl http://localhost:3000/api/communities?limit=10&offset=0

Expected: 200
[
  {
    "id": 1,
    "name": "ReactFans",
    "description": "...",
    "membersCount": 1,
    "interests": ["React", "JavaScript"],
    "createdAt": "2025-01-31T10:00:00Z"
  },
  ...
]

6. Get Community Details

curl http://localhost:3000/api/communities/1

Expected: 200
{
  "id": 1,
  "name": "ReactFans",
  "description": "...",
  "membersCount": 1,
  "interests": ["React", "JavaScript"],
  "isMember": false
}

7. Join Community

curl -X POST http://localhost:3000/api/communities/1/join \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 201
{
  "message": "Successfully joined community"
}

8. Try to Join Again (Already Member)

curl -X POST http://localhost:3000/api/communities/1/join \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 409
{
  "error": "Already a member of this community"
}

9. Update Community

curl -X PUT http://localhost:3000/api/communities/1 \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "description=Updated description for the community" \
  -F "interests=[\"React\", \"TypeScript\", \"Next.js\"]"

Expected: 200
{
  "id": 1,
  "name": "ReactFans",
  "description": "Updated description...",
  "interests": ["React", "TypeScript", "Next.js"]
}

10. Get Community Members

curl http://localhost:3000/api/communities/1/members?limit=50

Expected: 200
[
  {
    "id": 1,
    "name": "john",
    "fullname": "John Doe",
    "avatar": "https://..."
  }
]

11. Leave Community

curl -X POST http://localhost:3000/api/communities/1/leave \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 200
{
  "message": "Successfully left community"
}

12. Delete Community (Non-Creator)

curl -X DELETE http://localhost:3000/api/communities/1 \
  -H "Authorization: Bearer $DIFFERENT_TOKEN"

Expected: 403
{
  "error": "Only community creator can delete"
}

POST TESTS

1. Create Post (Not a Member)

curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "communityId=1" \
  -F "title=React 18 Features" \
  -F "textContent=Let's discuss the new features in React 18 and how they improve performance."

Expected: 403
{
  "error": "Must be a community member to post"
}

2. Join Community First

curl -X POST http://localhost:3000/api/communities/1/join \
  -H "Authorization: Bearer $ACCESS_TOKEN"

3. Create Post (Now as Member)

curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "communityId=1" \
  -F "title=React 18 Features" \
  -F "textContent=Let's discuss the new features in React 18 and how they improve performance. The introduction of concurrent rendering marks a significant shift, allowing React to prepare multiple versions of the UI at the same time." \
  -F "image=@/path/to/image.jpg"

Expected: 201
{
  "id": 1,
  "communityId": 1,
  "title": "React 18 Features",
  "textContent": "...",
  "upVotes": 0,
  "commentsCount": 0,
  "createdAt": "2025-01-31T10:00:00Z"
}

4. Create Post (Invalid Title - Too Short)

curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -F "communityId=1" \
  -F "title=React" \
  -F "textContent=Let's discuss the new features in React 18 and how they improve performance."

Expected: 400
{
  "error": "Title must be between 5 and 255 characters"
}

5. Get Post Details

curl http://localhost:3000/api/posts/1

Expected: 200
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
  "upVotes": 0,
  "commentsCount": 0,
  "userVote": null,
  "createdAt": "2025-01-31T10:00:00Z"
}

6. List Posts by Community

curl http://localhost:3000/api/posts/community/1?limit=10&offset=0

Expected: 200
[
  {
    "id": 1,
    "communityId": 1,
    "title": "React 18 Features",
    "createdBy": {...},
    "upVotes": 0,
    "commentsCount": 0,
    "createdAt": "2025-01-31T10:00:00Z"
  }
]

7. Get Trending Posts

curl http://localhost:3000/api/posts/trending?limit=10

Expected: 200
[
  {
    "id": 5,
    "communityId": 2,
    "communityName": "JSMasters",
    "title": "Advanced JS Patterns",
    "textContent": "... (first 200 chars)",
    "createdBy": {...},
    "upVotes": 150,
    "commentsCount": 25,
    "createdAt": "2025-01-30T10:00:00Z"
  }
]

VOTING TESTS

1. Upvote Post (First Time)

curl -X POST http://localhost:3000/api/posts/1/upvote \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 200
{
  "voteStatus": "upvoted",
  "upVotes": 1
}

2. Get Post (Check Vote)

curl http://localhost:3000/api/posts/1

Response includes:
"userVote": "upvote"
"upVotes": 1

3. Upvote Again (Toggle Off)

curl -X POST http://localhost:3000/api/posts/1/upvote \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 200
{
  "voteStatus": "removed",
  "upVotes": 0
}

4. Upvote Then Downvote (Switch)

curl -X POST http://localhost:3000/api/posts/1/upvote \
  -H "Authorization: Bearer $ACCESS_TOKEN"
→ upVotes: 1

curl -X POST http://localhost:3000/api/posts/1/downvote \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 200
{
  "voteStatus": "downvoted",
  "upVotes": -1
}

COMMENT TESTS

1. Add Comment

curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "textContent": "Great explanation of React 18 features!"
  }'

Expected: 201
{
  "id": 1,
  "postId": 1,
  "userId": 1,
  "textContent": "Great explanation of React 18 features!",
  "createdAt": "2025-01-31T11:00:00Z"
}

2. Add Empty Comment

curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"textContent": ""}'

Expected: 400
{
  "error": "Comment cannot be empty"
}

3. Get Comments

curl http://localhost:3000/api/posts/1/comments?limit=10&offset=0

Expected: 200
[
  {
    "id": 1,
    "postId": 1,
    "userId": 1,
    "textContent": "Great explanation!",
    "user": {
      "id": 1,
      "name": "john",
      "fullname": "John Doe",
      "avatar": "https://..."
    },
    "createdAt": "2025-01-31T11:00:00Z"
  }
]

4. Update Comment

curl -X PUT http://localhost:3000/api/posts/comments/1 \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"textContent": "Updated comment text"}'

Expected: 200
{
  "id": 1,
  "postId": 1,
  "textContent": "Updated comment text",
  "updatedAt": "2025-01-31T12:00:00Z"
}

5. Delete Comment

curl -X DELETE http://localhost:3000/api/posts/comments/1 \
  -H "Authorization: Bearer $ACCESS_TOKEN"

Expected: 200
{
  "message": "Comment deleted successfully"
}

JAVASCRIPT FETCH EXAMPLES

Create Community:

async function createCommunity() {
  const formData = new FormData();
  formData.append('name', 'ReactFans');
  formData.append('description', 'A community for React enthusiasts.');
  formData.append('interests', JSON.stringify(['React', 'JavaScript']));

  const response = await fetch('http://localhost:3000/api/communities', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    },
    body: formData
  });

  return response.json();
}

Create Post with Image:

async function createPost(communityId, title, content, imageFile) {
  const formData = new FormData();
  formData.append('communityId', communityId);
  formData.append('title', title);
  formData.append('textContent', content);
  if (imageFile) formData.append('image', imageFile);

  const response = await fetch('http://localhost:3000/api/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    },
    body: formData
  });

  return response.json();
}

Upvote Post:

async function upvotePost(postId) {
  const response = await fetch(
    `http://localhost:3000/api/posts/${postId}/upvote`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    }
  );

  return response.json();
}

Add Comment:

async function addComment(postId, text) {
  const response = await fetch(
    `http://localhost:3000/api/posts/${postId}/comments`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ textContent: text })
    }
  );

  return response.json();
}

REACT COMPONENT EXAMPLES

List Communities:

import { useState, useEffect } from 'react';
import { communityAPI } from '@/services/forumAPI';

export function CommunitiesList() {
  const [communities, setCommunities] = useState([]);

  useEffect(() => {
    communityAPI.listCommunities().then(setCommunities);
  }, []);

  return (
    <div>
      {communities.map(c => (
        <div key={c.id}>
          <h3>{c.name}</h3>
          <p>{c.description}</p>
          <p>Members: {c.membersCount}</p>
        </div>
      ))}
    </div>
  );
}

Create Post:

import { useState } from 'react';
import { postAPI } from '@/services/forumAPI';

export function PostForm({ communityId }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const post = await postAPI.createPost({
        communityId,
        title,
        textContent: content
      });
      console.log('Post created:', post);
    } catch (err) {
      console.error('Error:', err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Content"
      />
      <button type="submit">Post</button>
    </form>
  );
}

ERROR HANDLING:

try {
  await postAPI.createPost(data);
} catch (err) {
  if (err.message.includes('Must be a community member')) {
    console.log('Join community first');
  } else if (err.message.includes('Title must be')) {
    console.log('Invalid title');
  } else {
    console.log('Unexpected error:', err.message);
  }
}
