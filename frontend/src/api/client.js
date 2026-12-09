// Cliente HTTP de la API. La URL sale de VITE_API_URL (archivo .env de la raíz).
const BASE_URL = import.meta.env.VITE_API_URL;
if (!BASE_URL) {
  throw new Error('Falta VITE_API_URL en el archivo .env de la raíz del proyecto');
}

const TOKEN_KEY = 'tv_token';

// El token se guarda en sessionStorage: se borra al cerrar la pestaña.
// No se guardan datos del negocio en el navegador; todo se consulta a la API.
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

/** Error de la API con el mensaje en español y los errores por campo. */
export class ApiError extends Error {
  constructor(status, message, fields = {}, data = null) {
    super(message);
    this.status = status;
    this.fields = fields || {};
    this.data = data;
  }
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor. Verifique que el backend esté encendido.');
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, data?.message || 'Ocurrió un error inesperado', data?.fields, data);
  }
  return data;
}

/** Arma la cadena ?a=1&b=2 ignorando valores vacíos. */
export function query(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== false) q.append(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body = {}) => request('PUT', path, body),
  patch: (path, body = {}) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
};
