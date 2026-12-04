import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';
import getBuscarProdutosPorTermo from '../helpers/requests/searchProducts.js';

const casosDeBusca = new SharedArray('termos de busca de produtos', function() {
  return JSON.parse(open('../fixtures/productSearch.json'));
});
const tempoRespostaBusca = new Trend('search_products_response_time', true);
const taxaFalhaBusca = new Rate('search_products_error_rate');

export const options = {
  scenarios: {
    search_products_open_load: {
      executor: 'constant-arrival-rate',
      rate: 65, //requisições
      timeUnit: '1s', //por segundo
      duration: '15s',
      preAllocatedVUs: 150,
      maxVUs: 200
    }
  },
  thresholds: {
    'http_req_duration{endpoint:search_products}': ['p(95)<400'],
    search_products_response_time: ['p(95)<400'],
    search_products_error_rate: ['rate<0.01'],
    checks: ['rate>0.99']
  }
};

export default function() {
  const caso = casosDeBusca[__ITER % casosDeBusca.length];
  const res = getBuscarProdutosPorTermo({
    q: caso.search,
    page: caso.page,
    limit: caso.limit
  });

  tempoRespostaBusca.add(res.timings.duration);
  taxaFalhaBusca.add(res.status >= 400);
  check(res, {
    'GET /search/products retorna status 200': (response) => response.status === 200
  });
}
