import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// El único .env del proyecto está en la raíz (carpeta superior).
// Vite solo entrega al navegador las variables que empiezan por VITE_,
// así que las credenciales de la base de datos y el JWT_SECRET nunca llegan al frontend.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');
  // Opcional: si VITE_API_URL es una ruta relativa (por ejemplo /api), el servidor de
  // desarrollo reenvía esas peticiones al backend y el navegador no hace llamadas a otro origen.
  const relative = (env.VITE_API_URL || '').startsWith('/');
  return {
    plugins: [react()],
    envDir: '..',
    envPrefix: 'VITE_',
    server: {
      port: 5173,
      strictPort: true,
      proxy: relative ? { [env.VITE_API_URL]: `http://localhost:${env.BACKEND_PORT || 8080}` } : undefined,
    },
    preview: { port: 5173, strictPort: true },
  };
});
