import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'local-llm-proxy',
      configureServer(server) {
        server.middlewares.use('/api/llm-proxy', async (req, res) => {
          // Allow CORS from any origin for this proxy endpoint
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }

          try {
            const urlObj = new URL(req.url || '', 'http://localhost');
            const targetUrl = urlObj.searchParams.get('target');

            if (!targetUrl) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Missing target URL query parameter' }));
              return;
            }

            // Read request body if POST
            let bodyData: string | undefined = undefined;
            if (req.method === 'POST') {
              const buffers: Buffer[] = [];
              for await (const chunk of req) {
                buffers.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
              }
              bodyData = Buffer.concat(buffers).toString('utf-8');
            }

            const fetchRes = await fetch(targetUrl, {
              method: req.method,
              headers: {
                'Content-Type': 'application/json',
              },
              body: bodyData,
            });

            res.statusCode = fetchRes.status;
            res.setHeader('Content-Type', fetchRes.headers.get('Content-Type') || 'application/json');
            const responseText = await fetchRes.text();
            res.end(responseText);
          } catch (err: any) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || 'Proxy fetch failed' }));
          }
        });
      },
    },
  ],
  server: {
    host: true,
  },
})
