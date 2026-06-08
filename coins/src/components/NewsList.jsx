import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function NewsList({ news, loading, error, symbol, onRetry }) {
  return (
    <section className="card news">
      <h2>📰 Notícias sobre {symbol}</h2>

      {loading && <LoadingSpinner message="Buscando notícias..." />}
      {error && <ErrorMessage message={error} onRetry={onRetry} />}

      {!loading && !error && news.length === 0 && (
        <p>Nenhuma notícia encontrada.</p>
      )}

      {!loading && !error && news.length > 0 && (
        <ul>
          {news.map((article, i) => (
            <li key={i}>
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                <h3>{article.title}</h3>
              </a>
              <p className="source">📍 {article.source?.name || 'Fonte desconhecida'}</p>
              {article.description && <p className="desc">{article.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}