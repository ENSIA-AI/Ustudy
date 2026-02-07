import './ConfirmationModal.css';

export default function ConfirmationModal({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  isDanger = true
}) {
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  return (
    <div className="confirmation-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirmation-modal">
        <div className="confirmation-modal__header">
          <div className={`confirmation-modal__icon-container ${isDanger ? 'danger' : 'info'}`}>
            <span className="confirmation-modal__icon">{isDanger ? '!' : 'i'}</span>
          </div>
          <h2 className="confirmation-modal__title">{title}</h2>
        </div>
        <div className="confirmation-modal__body">
          <p className="confirmation-modal__message">{message}</p>
        </div>
        <div className="confirmation-modal__footer">
          <button
            type="button"
            className="confirmation-modal__button confirmation-modal__button--cancel"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`confirmation-modal__button ${isDanger ? 'confirmation-modal__button--danger' : 'confirmation-modal__button--confirm'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

