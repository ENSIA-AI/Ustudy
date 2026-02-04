import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import './EditCommentModal.css'
import { postAPI } from "../../../services/forumAPI";

export default function EditCommentModal({ onClose, comment, onSave }) {
  const [textContent, setTextContent] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = "hidden";
    document.body.classList.add("no-scrollbar");

    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("no-scrollbar");
    };
  }, []);

  useEffect(() => {
    if (comment) {
      setTextContent(comment.textContent || "");
    }
  }, [comment]);

  function handleChange(event) {
    setTextContent(event.target.value);
    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!textContent.trim()) {
      setError("Comment can't be empty");
      return;
    }

    if (submitting) return;

    try {
      setSubmitting(true);
      await postAPI.updateComment(comment.id, textContent);

      if (onSave) {
        onSave(textContent);
      }
      onClose();
    } catch (err) {
      console.error('Error updating comment:', err);
      setError(err.message || 'Failed to update comment');
      setSubmitting(false);
    }
  }

  return createPortal(
    <div className="overlay" onClick={onClose}>
      <form className="comment-edit-form" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <div className="form-header">
          <h2 className="form-title">Edit Comment</h2>
          <button type="button" className="close-button" onClick={onClose}>x</button>
        </div>

        <div className="form-row">
          <label htmlFor="input-comment-text" className="input-label">Comment</label>
          <textarea
            name="textContent"
            id="input-comment-text"
            rows="6"
            value={textContent}
            onChange={handleChange}
            placeholder="Enter your comment..."
            disabled={submitting}
          />
          <span className="error-span">{error}</span>
        </div>

        <div className="form-footer">
          <button type="button" className="cancel-btn" onClick={onClose} disabled={submitting}>Cancel</button>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
