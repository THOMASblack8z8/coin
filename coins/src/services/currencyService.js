const BASE_URL = 'https://api.frankfurter.dev/v1';

// Formata data para AAAA-MM-DD
const formatDate = (date) => date.toISOString().split('T')[0];

export const currencyService = {
  // Lista de moedas disponíveis
  async getCurrencies() {
    const res = await fetch(`${BASE_URL}/currencies`);
    if (!res.ok) throw new Error('Falha ao carregar lista de moedas');
    return res.json();
  },

  // Cotação atual (latest)
  async getLatest(base, symbol) {
    const res = await fetch(`${BASE_URL}/latest?base=${base}&symbols=${symbol}`);
    if (!res.ok) throw new Error('Falha ao obter cotação atual');
    return res.json();
  },

  // Série histórica para o gráfico
  async getHistory(base, symbol, days = 30) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    const url = `${BASE_URL}/${formatDate(start)}..${formatDate(end)}?base=${base}&symbols=${symbol}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Falha ao obter histórico');
    return res.json();
  },
};