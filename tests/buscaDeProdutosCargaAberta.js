import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';
import getBuscarProdutos from '../helpers/requests/products.js';

const casosDeBusca = new SharedArray('casos de busca de produtos', function() {
  return JSON.parse(open('../fixtures/productSearch.json'));
});
const tempoRespostaProdutos = new Trend('products_response_time', true);
const taxaFalhaProdutos = new Rate('products_error_rate');

export const options = {
  scenarios: {
    products_open_load: {
      executor: 'ramping-arrival-rate',
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 70,
      maxVUs: 100,
      stages: [
        { duration: '5s', target: 30 },
        { duration: '5s', target: 65 },
        { duration: '10s', target: 65 },
        { duration: '5s', target: 0 }
      ]
    }
  },
  thresholds: {
    'http_req_duration{endpoint:products}': ['p(95)<400'],
    products_response_time: ['p(95)<400'],
    products_error_rate: ['rate<0.01'],
    checks: ['rate>0.99']
  }
};

export default function() {
  const caso = casosDeBusca[__ITER % casosDeBusca.length];
  const res = getBuscarProdutos(caso);

  tempoRespostaProdutos.add(res.timings.duration);
  taxaFalhaProdutos.add(res.status >= 400);
  check(res, {
    'GET /products retorna status 200': (response) => response.status === 200
  });
}
