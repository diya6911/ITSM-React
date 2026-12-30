export default function Modal({ isOpen, wide = false, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal"
      id="modal"
      role="dialog"
      aria-modal="true"
      style={{ display: 'grid' }}
    >
      <div className={`modal-card${wide ? ' wide' : ''}`}>
        <button
          type="button"
          className="close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>
        <div id="modalContent">{children}</div>
      </div>
    </div>
  );
}
