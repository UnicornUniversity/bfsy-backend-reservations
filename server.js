import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compose } from './src/composition.js';

export function createServer(options = {}) {
  const application = compose(options);
  const server = http.createServer(application.api);
  server.once('close', application.dispose);
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3004);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const storagePath = fileURLToPath(new URL('./data/runtime/state.json', import.meta.url));
  const server = createServer({ storagePath });
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => {
    const baseUrl = `http://127.0.0.1:${port}`;
    console.log(`BFSY Consultation booking backend: ${baseUrl}`);
    console.log(`Swagger UI: ${baseUrl}/api-docs/`);
    console.log(`OpenAPI JSON: ${baseUrl}/openapi.json`);
    console.log('Stop with Ctrl+C.');
  });
}
