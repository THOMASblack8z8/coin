const API_KEY = import.meta.env.VITE_GNEWS_API_KEY;
const BASE_URL = 'https://gnews.io/api/v4';

export const newsService = {
  async searchByCurrency(currencyCode) {
    if (!API_KEY) {
      throw new Error('Chave da API de notícias não configurada (.env)');
    }
    const url = `${BASE_URL}/search?q=${currencyCode}&lang=pt&max=6&apikey=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Falha ao buscar notícias');
    return res.json();
  },
};