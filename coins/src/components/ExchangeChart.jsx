import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function ExchangeChart({ history, loading, error, base, symbol, onRetry }) {
  return (
    <section className="card chart">
      <h2>📈 Variação nos últimos 30 dias ({base} → {symbol})</h2>

      {loading && <LoadingSpinner message="Carregando histórico..." />}
      {error && <ErrorMessage message={error} onRetry={onRetry} />}

      {!loading && !error && history.length > 0 && (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="rate"
              stroke="#4f46e5"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {!loading && !error && history.length === 0 && (
        <p>Sem dados históricos disponíveis para este par.</p>
      )}
    </section>
  );
}