import { useState, useEffect, useCallback } from 'react';
import { currencyService } from '../services/currencyService';
import { newsService } from '../services/newsService';

export function useCurrency(base, symbol) {
  const [currencies, setCurrencies] = useState([]);
  const [rate, setRate] = useState(null);
  const [history, setHistory] = useState([]);
  const [news, setNews] = useState([]);

  const [loadingRates, setLoadingRates] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingNews, setLoadingNews] = useState(false);

  const [errorRates, setErrorRates] = useState(null);
  const [errorHistory, setErrorHistory] = useState(null);
  const [errorNews, setErrorNews] = useState(null);

  // Carrega lista de moedas uma única vez
  useEffect(() => {
    currencyService.getCurrencies()
      .then(setCurrencies)
      .catch(() => setCurrencies(['USD', 'BRL', 'EUR', 'GBP']));
  }, []);

  // Cotação atual
  const fetchRate = useCallback(async () => {
    if (!base || !symbol || base === symbol) return;
    setLoadingRates(true);
    setErrorRates(null);
    try {
      const data = await currencyService.getLatest(base, symbol);
      setRate(data.rates[symbol] ?? null);
    } catch (e) {
      setErrorRates(e.message);
      setRate(null);
    } finally {
      setLoadingRates(false);
    }
  }, [base, symbol]);

  // Histórico
  const fetchHistory = useCallback(async () => {
    if (!base || !symbol || base === symbol) return;
    setLoadingHistory(true);
    setErrorHistory(null);
    try {
      const data = await currencyService.getHistory(base, symbol, 30);
      const points = Object.entries(data.rates).map(([date, values]) => ({
        date,
        rate: values[symbol],
      }));
      setHistory(points);
    } catch (e) {
      setErrorHistory(e.message);
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [base, symbol]);

  // Notícias
  const fetchNews = useCallback(async () => {
    if (!symbol) return;
    setLoadingNews(true);
    setErrorNews(null);
    try {
      const data = await newsService.searchByCurrency(symbol);
      setNews(data.articles || []);
    } catch (e) {
      setErrorNews(e.message);
      setNews([]);
    } finally {
      setLoadingNews(false);
    }
  }, [symbol]);

  // Reexecuta quando as moedas mudam
  useEffect(() => {
    fetchRate();
    fetchHistory();
    fetchNews();
  }, [fetchRate, fetchHistory, fetchNews]);

  return {
    currencies,
    rate, history, news,
    loadingRates, loadingHistory, loadingNews,
    errorRates, errorHistory, errorNews,
    refetch: () => { fetchRate(); fetchHistory(); fetchNews(); },
  };
}