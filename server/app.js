import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { config } from './config.js';
import { loadAll } from './content.js';
import { Media } from './models.js';
import { adminPage, sitePage } from './html.js';
import { adminApi } from './routes/admin.js';
import { publicApi, serveMedia } from './routes/public.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  if (config.canonicalHost) {
    app.use((req, res, next) => (req.hostname && req.hostname !== config.canonicalHost && !req.hostname.startsWith('localhost')
      ? res.redirect(301, `https://${config.canonicalHost}${req.originalUrl}`) : next()));
  }

  app.use((req, res, next) => { res.locals.nonce = crypto.randomBytes(16).toString('base64'); next(); });
  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));
  app.use(compression());
  app.use(cookieParser());

  const api = express.Router();
  api.use(express.json({ limit: '400kb', type: 'application/json' }));
  api.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  api.use('/admin', adminApi);
  api.use(publicApi);
  api.use((req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use('/api', api);

  app.get('/media/:id', serveMedia);

  /* A favicon or share image uploaded in the admin panel replaces the built-in file. */
  const swap = (field) => async (req, res, next) => {
    const id = (await loadAll()).content.brand[field];
    if (!id) return next();
    const m = await Media.findById(id);
    if (!m) return next();
    res.set({ 'Content-Type': m.type, 'Cache-Control': 'public, max-age=3600' }).send(m.data);
  };
  app.get(['/favicon.ico', '/favicon-32.png', '/apple-touch-icon.png'], swap('favicon'));
  app.get('/og-image.png', swap('ogImage'));

  app.use('/assets', express.static(path.join(config.distDir, 'assets'), { immutable: true, maxAge: '1y', index: false }));
  app.use(express.static(config.distDir, { index: false, maxAge: '1h' }));

  app.get(['/admin', '/admin/{*rest}'], async (req, res) => {
    const html = adminPage((await loadAll()).content);
    if (!html) return res.status(503).send('Run npm run build first.');
    res.set('Cache-Control', 'no-cache').type('html').send(html);
  });

  app.get('/{*rest}', async (req, res) => {
    const smart = /^\/smart-school\/?$/.test(req.path);
    const known = smart || req.path === '/' || req.path === '/index.html';
    const html = sitePage((await loadAll()).content, { smart, nonce: res.locals.nonce });
    if (!html) return res.status(503).send('Run npm run build first.');
    res.status(known ? 200 : 404).set('Cache-Control', 'no-cache').type('html').send(html);
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : err.type === 'entity.too.large' ? 413 : 500);
    if (status >= 500) console.error(err);
    const message = status === 413 ? 'That is too large. Images can be up to 4 MB.' : status >= 500 ? 'Something went wrong on the server.' : err.message;
    if (req.path.startsWith('/api/')) return res.status(status).json({ error: message });
    res.status(status).send(message);
  });
  return app;
}
