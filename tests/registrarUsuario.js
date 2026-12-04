import { check } from 'k6';
import postRegistrarUsuario from '../helpers/requests/registerUser.js';

export const options = {
  vus: 500,
  iterations: 1000,
};

export default function() {
  const uniqueId = `${Date.now()}-${__VU}-${__ITER}`;
  const usuario = {
    name: `k6-user-${uniqueId}`,
    email: `k6-${uniqueId}@email.test`,
    password: 'Teste123456@'
  };

  const res = postRegistrarUsuario(usuario);
  check(res, {
    'usuario cadastrado (201)': (response) => response.status === 201
  });
}
