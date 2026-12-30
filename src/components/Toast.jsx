export default function Toast({ message }) {
  return (
    <div
      className="toast"
      id="toast"
      role="status"
      aria-live="polite"
      style={{ display: message ? 'block' : 'none' }}
    >
      {message}
    </div>
  );
}
