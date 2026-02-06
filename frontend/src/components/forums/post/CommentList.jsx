import { useState, useEffect } from "react";
import Comment from "./Comment";
import './CommentList.css'
import { postAPI } from "../../../services/forumAPI";

export default function CommentsList({ postId, refreshTrigger = 0, currentUserId, communityOwnerId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchComments() {
      if (!postId) return;

      try {
        setLoading(true);
        const commentsData = await postAPI.getComments(postId);
        setComments(commentsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching comments:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchComments();
  }, [postId, refreshTrigger]);

  const handleDeleteComment = (commentId) => {
    setComments(comments.filter(c => c.id !== commentId));
  };

  if (loading) {
    return <div className="comment-list">Loading comments...</div>;
  }

  if (error) {
    return <div className="comment-list" style={{ color: 'red' }}>Error loading comments: {error}</div>;
  }

  if (comments.length === 0) {
    return <div className="comment-list">No comments yet. Be the first to comment!</div>;
  }

  return (
    <div className="comment-list">
      {comments.map((c) => (
        <Comment
          key={c.id}
          id={c.id}
          ownerId={c.userId || c.user?.id}
          ownerName={c.user?.name || 'Anonymous'}
          ownerAvatar={c.user?.avatar}
          textContent={c.textContent}
          createdAt={c.createdAt}
          upvotes={c.upvotes || 0}
          currentUserId={currentUserId}
          communityOwnerId={communityOwnerId}
          onDelete={() => handleDeleteComment(c.id)}
        />
      ))}
    </div>
  )
}