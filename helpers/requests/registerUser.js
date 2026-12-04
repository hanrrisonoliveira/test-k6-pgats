import http from 'k6/http';
import { BASE_URL } from '../config.js';

function postRegistrarUsuario(usuario) {
  return http.post(
    `${BASE_URL}/auth/register`,
    JSON.stringify(usuario),
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}

export default postRegistrarUsuario;
