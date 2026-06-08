import { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function CurrencyConverter({
  currencies, rate, loading, error, onRetry, onConvert,
}) {
  const [amount, setAmount] = useState(1);
  const [base, setBase] = useState('USD');
  const [symbol, setSymbol] = useState('BRL');

  // Notifica o pai sobre mudanças
  useEffect(() => {
    onConvert(base, symbol);
  }, [base, symbol, onConvert]);

  const converted = rate != null ? (amount * rate).toFixed(2) : '—';

  return (
    <section className="card converter">
      <h2>💱 Conversor de Moedas</h2>

      <label>
        Valor:
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>

      <div className="selectors">
        <label>
          De:
          <select value={base} onChange={(e) => setBase(e.target.value)}>
            {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Para:
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>

      <div className="result">
        {loading && <LoadingSpinner message="Buscando cotação..." />}
        {error && <ErrorMessage message={error} onRetry={onRetry} />}
        {!loading && !error && (
          <p className="converted-value">
            <strong>{amount} {base}</strong> = <strong>{converted} {symbol}</strong>
            {rate && <span className="rate"> (1 {base} = {rate.toFixed(4)} {symbol})</span>}
          </p>
        )}
      </div>
    </section>
  );
}