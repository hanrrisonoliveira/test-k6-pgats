import http from 'k6/http';
import { BASE_URL } from '../config.js';
import buildQueryString from './queryString.js';

function getBuscarProdutosPorTermo(filtros = {}) {
  const query = buildQueryString(filtros);
  const url = query ? `${BASE_URL}/search/products?${query}` : `${BASE_URL}/search/products`;

  return http.get(url, { tags: { endpoint: 'search_products' } });
}

export default getBuscarProdutosPorTermo;
