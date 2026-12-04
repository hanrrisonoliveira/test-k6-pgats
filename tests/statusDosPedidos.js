import { sleep, check } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';
import realizarLogin from '../helpers/requests/login.js';
import getBuscarPedidos from '../helpers/requests/orders.js';

const statusPedidos = new SharedArray('status dos pedidos', function() {
  return JSON.parse(open('../fixtures/orderStatus.json'));
});
const tempoRespostaPedidos = new Trend('orders_response_time', true);
const taxaFalhaPedidos = new Rate('orders_error_rate');

export const options = {
  scenarios: {
    orders_closed_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '5s', target: 10 },
        { duration: '10s', target: 20 },
        { duration: '5s', target: 0 }
      ],
      gracefulRampDown: '5s'
    }
  },
  thresholds: {
    'http_req_duration{endpoint:orders}': ['p(95)<400'],
    orders_response_time: ['p(95)<400'],
    orders_error_rate: ['rate<0.01'],
    checks: ['rate>0.99']
  }
};

export function setup() {
  let resLogin = realizarLogin('admin@ecommerce.local', '123456');
  return resLogin.json('token');
}

export default function(token) {
  const caso = statusPedidos[__ITER % statusPedidos.length];
  const res = getBuscarPedidos(token, caso);

  tempoRespostaPedidos.add(res.timings.duration);
  taxaFalhaPedidos.add(res.status >= 400);
  check(res, { 'GET /orders retorna status 200': (response) => response.status === 200 });
  sleep(1);
}

