import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import './App.css';

const API_BASE = 'https://api.frankfurter.dev/v1';

function App() {
  // State
  const [currencies, setCurrencies] = useState({});
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState(1);
  const [rate, setRate] = useState(null);
  const [convertedAmount, setConvertedAmount] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [news, setNews] = useState([]);
  
  // Loading states
  const [loadingCurrencies, setLoadingCurrencies] = useState(true);
  const [loadingRate, setLoadingRate] = useState(false);
  const [loadingHistorical, setLoadingHistorical] = useState(false);
  const [loadingNews, setLoadingNews] = useState(false);
  
  // Error states
  const [rateError, setRateError] = useState(null);
  const [historicalError, setHistoricalError] = useState(null);
  const [newsError, setNewsError] = useState(null);

  // Fetch available currencies on mount
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await fetch(`${API_BASE}/currencies`);
        if (!response.ok) throw new Error('Failed to fetch currencies');
        const data = await response.json();
        setCurrencies(data);
      } catch (err) {
        console.error('Currency fetch error:', err);
        setRateError('Could not load currency list');
      } finally {
        setLoadingCurrencies(false);
      }
    };
    fetchCurrencies();
  }, []);

  // Fetch exchange rate when from/to currency changes
  useEffect(() => {
    if (fromCurrency === toCurrency) {
      setRate(1);
      setRateError(null);
      return;
    }

    const fetchRate = async () => {
      setLoadingRate(true);
      setRateError(null);
      try {
        const response = await fetch(
          `${API_BASE}/latest?base=${fromCurrency}&symbols=${toCurrency}`
        );
        if (!response.ok) throw new Error('Rate fetch failed');
        const data = await response.json();
        const newRate = data.rates[toCurrency];
        if (!newRate) throw new Error('Rate not available');
        setRate(newRate);
      } catch (err) {
        setRateError(err.message);
        setRate(null);
      } finally {
        setLoadingRate(false);
      }
    };
    fetchRate();
  }, [fromCurrency, toCurrency]);

  // Update converted amount when rate or amount changes
  useEffect(() => {
    if (rate !== null && amount !== null && !isNaN(amount)) {
      setConvertedAmount((amount * rate).toFixed(2));
    } else if (fromCurrency === toCurrency) {
      setConvertedAmount(amount?.toFixed(2) || '0.00');
    } else {
      setConvertedAmount(null);
    }
  }, [amount, rate, fromCurrency, toCurrency]);

  // Fetch historical data (last 7 days)
  useEffect(() => {
    if (fromCurrency === toCurrency) {
      setHistoricalData([]);
      return;
    }

    const fetchHistorical = async () => {
      setLoadingHistorical(true);
      setHistoricalError(null);
      
      // Calculate date range (last 7 days)
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 6);
      
      const formatDate = (date) => date.toISOString().split('T')[0];
      const start = formatDate(startDate);
      const end = formatDate(endDate);
      
      try {
        const response = await fetch(
          `${API_BASE}/${start}..${end}?base=${fromCurrency}&symbols=${toCurrency}`
        );
        if (!response.ok) throw new Error('Historical data fetch failed');
        const data = await response.json();
        
        // Transform data for chart
        const chartData = Object.entries(data.rates)
          .map(([date, rates]) => ({
            date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            rate: rates[toCurrency],
            fullDate: date,
          }))
          .sort((a, b) => new Date(a.fullDate) - new Date(b.fullDate));
        
        setHistoricalData(chartData);
      } catch (err) {
        setHistoricalError(err.message);
        setHistoricalData([]);
      } finally {
        setLoadingHistorical(false);
      }
    };
    fetchHistorical();
  }, [fromCurrency, toCurrency]);

  // Fetch news for destination currency
  const fetchNews = useCallback(async () => {
    const apiKey = process.env.REACT_APP_GNEWS_API_KEY;
    if (!apiKey) {
      setNewsError('News API key not configured');
      return;
    }
    
    setLoadingNews(true);
    setNewsError(null);
    
    // Get currency name for better search
    const currencyName = currencies[toCurrency] || toCurrency;
    const searchTerm = `${currencyName} currency exchange rate`;
    
    try {
      const response = await fetch(
        `https://gnews.io/api/v4/search?q=${encodeURIComponent(searchTerm)}&lang=en&max=5&token=${apiKey}`
      );
      if (!response.ok) throw new Error('News fetch failed');
      const data = await response.json();
      
      const articles = data.articles.map(article => ({
        title: article.title,
        source: article.source.name,
        url: article.url,
      }));
      setNews(articles);
    } catch (err) {
      setNewsError(err.message);
      setNews([]);
    } finally {
      setLoadingNews(false);
    }
  }, [toCurrency, currencies]);

  useEffect(() => {
    if (toCurrency && Object.keys(currencies).length > 0) {
      fetchNews();
    }
  }, [toCurrency, currencies, fetchNews]);

  // Handle amount input change
  const handleAmountChange = (e) => {
    const value = parseFloat(e.target.value);
    setAmount(isNaN(value) ? 0 : value);
  };

  // Swap currencies
  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>💱 Currency Converter</h1>
        <p>Real-time exchange rates & news</p>
      </header>

      <main>
        {/* Converter Section */}
        <section className="converter-section">
          <h2>Currency Converter</h2>
          <div className="converter-card">
            <div className="converter-inputs">
              <div className="input-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={amount}
                  onChange={handleAmountChange}
                  step="0.01"
                  min="0"
                />
              </div>
              
              <div className="input-group">
                <label>From</label>
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  disabled={loadingCurrencies}
                >
                  {Object.entries(currencies).map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} - {name}
                    </option>
                  ))}
                </select>
              </div>

              <button onClick={handleSwapCurrencies} className="swap-btn">
                ⇄
              </button>

              <div className="input-group">
                <label>To</label>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  disabled={loadingCurrencies}
                >
                  {Object.entries(currencies).map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} - {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="conversion-result">
              {loadingRate && <div className="loading-spinner">Fetching rate...</div>}
              {rateError && <div className="error-message">⚠️ {rateError}</div>}
              {!loadingRate && !rateError && convertedAmount !== null && (
                <div className="result-text">
                  {amount} {fromCurrency} = <strong>{convertedAmount} {toCurrency}</strong>
                </div>
              )}
              {fromCurrency === toCurrency && !loadingRate && (
                <div className="result-text">Same currency selected: {amount} {fromCurrency}</div>
              )}
            </div>
          </div>
        </section>

        {/* Chart Section */}
        <section className="chart-section">
          <h2>7-Day Exchange Rate History</h2>
          <div className="chart-card">
            {loadingHistorical && <div className="loading-spinner">Loading chart data...</div>}
            {historicalError && <div className="error-message">⚠️ {historicalError}</div>}
            {!loadingHistorical && !historicalError && historicalData.length > 0 && (
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis 
                    domain={['auto', 'auto']}
                    tickFormatter={(value) => value.toFixed(4)}
                  />
                  <Tooltip 
                    formatter={(value) => value.toFixed(4)}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#2563eb" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
            {!loadingHistorical && !historicalError && historicalData.length === 0 && fromCurrency !== toCurrency && (
              <div className="info-message">No historical data available for this pair</div>
            )}
            {fromCurrency === toCurrency && (
              <div className="info-message">Select different currencies to see historical chart</div>
            )}
          </div>
        </section>

        {/* News Section */}
        <section className="news-section">
          <h2>📰 News about {toCurrency}</h2>
          <div className="news-card">
            {loadingNews && <div className="loading-spinner">Loading news...</div>}
            {newsError && (
              <div className="error-message">
                ⚠️ {newsError} - News may be unavailable
              </div>
            )}
            {!loadingNews && !newsError && news.length === 0 && (
              <div className="info-message">No news found for {toCurrency}</div>
            )}
            {!loadingNews && news.length > 0 && (
              <ul className="news-list">
                {news.map((item, index) => (
                  <li key={index} className="news-item">
                    <a 
                      href={item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="news-title"
                    >
                      {item.title}
                    </a>
                    <span className="news-source">Source: {item.source}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;