export default function LoadingSpinner({ message = 'Carregando...' }) {
  return (
    <div className="loading">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}