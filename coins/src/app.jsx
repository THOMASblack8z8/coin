import { useCallback, useState } from 'react';
import { useCurrency } from './hooks/useCurrency';
import CurrencyConverter from './components/CurrencyConverter';
import ExchangeChart from './components/ExchangeChart';
import NewsList from './components/NewsList';
import './App.css';

export default function App() {
  const [pair, setPair] = useState({ base: 'USD', symbol: 'BRL' });
  const {
    currencies, rate, history, news,
    loadingRates, loadingHistory, loadingNews,
    errorRates, errorHistory, errorNews,
  } = useCurrency(pair.base, pair.symbol);

  const handleConvert = useCallback((base, symbol) => {
    setPair({ base, symbol });
  }, []);

  return (
    <div className="app">
      <header>
        <h1>💰 Conversor de Moedas em Tempo Real</h1>
        <p>Cotação, histórico e notícias em um só lugar</p>
      </header>

      <main>
        <CurrencyConverter
          currencies={currencies}
          rate={rate}
          loading={loadingRates}
          error={errorRates}
          onRetry={() => window.location.reload()}
          onConvert={handleConvert}
        />

        <ExchangeChart
          history={history}
          loading={loadingHistory}
          error={errorHistory}
          base={pair.base}
          symbol={pair.symbol}
          onRetry={() => window.location.reload()}
        />

        <NewsList
          news={news}
          loading={loadingNews}
          error={errorNews}
          symbol={pair.symbol}
          onRetry={() => window.location.reload()}
        />
      </main>

      <footer>
        <p>Cotações: Frankfurter API · Notícias: GNews API</p>
      </footer>
    </div>
  );
}