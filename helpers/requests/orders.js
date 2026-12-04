import http from 'k6/http';
import { BASE_URL } from '../config.js';
import buildQueryString from './queryString.js';

function getBuscarPedidos(token, filtros = {}) {
   const query = buildQueryString(filtros);
   const url = query ? `${BASE_URL}/orders?${query}` : `${BASE_URL}/orders`;

   return http.get(url, {
      headers: {
         Authorization: `Bearer ${token}`
      },
      tags: { endpoint: 'orders' }
   });
}

export default getBuscarPedidos
