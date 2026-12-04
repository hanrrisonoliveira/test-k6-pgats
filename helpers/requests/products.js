import http from 'k6/http';
import { BASE_URL } from '../config.js';
import buildQueryString from './queryString.js';

function getBuscarProdutos(filtros = {}) {
   const query = buildQueryString(filtros);
   const url = query ? `${BASE_URL}/products?${query}` : `${BASE_URL}/products`;

   return http.get(url, { tags: { endpoint: 'products' } });
}

export default getBuscarProdutos