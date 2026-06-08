export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error">
      <p>⚠️ {message}</p>
      {onRetry && <button onClick={onRetry}>Tentar novamente</button>}
    </div>
  );
}