import { createPortal } from "react-dom";
import "./DeleteConfirmModal.css";

export default function DeleteConfirmModal({ onClose, onConfirm, message }) {
  return createPortal(
    <div className="delete-overlay" onClick={onClose}>
      <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
        <h3>Confirm Deletion</h3>
        <p>{message || "Are you sure you want to delete this?"}</p>

        <div className="delete-buttons">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="delete-btn" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
