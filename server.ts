import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ZodError } from 'zod';
import { MuseumStore } from './server/store.ts';
import {
  HttpError,
  authenticateOptional,
  clearSessionCookie,
  requireAuth,
  requireRoles,
  setSessionCookie,
  type AuthedRequest,
} from './server/auth.ts';
import { AuthService } from './server/services/authService.ts';
import { UsersService } from './server/services/usersService.ts';
import { ArtistsService } from './server/services/artistsService.ts';
import { ArtworksService } from './server/services/artworksService.ts';
import { CollectionsService } from './server/services/collectionsService.ts';
import { FavoritesService } from './server/services/favoritesService.ts';
import { ShopService } from './server/services/shopService.ts';
import { OrdersService } from './server/services/ordersService.ts';
import {
  cartAddDto,
  cartUpdateDto,
  claimAdminDto,
  createArtistDto,
  createArtworkDto,
  createCollectionDto,
  createOrderDto,
  createProductDto,
  loginDto,
  registerDto,
  updateArtistDto,
  updateArtworkDto,
  updateCollectionDto,
  updateOrderStatusDto,
  updateProductDto,
  updateProfileDto,
  updateRoleDto,
} from './server/validators.ts';
import { openApiSpec } from './server/openapi.ts';
import type { Role } from './server/types.ts';

function asyncHandler(fn: (req: AuthedRequest, res: Response) => void | Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as AuthedRequest, res)).catch(next);
  };
}

function getParam(val: string | string[] | undefined): string {
  return Array.isArray(val) ? val[0] ?? '' : val ?? '';
}

function getQueryString(val: unknown): string | undefined {
  return typeof val === 'string' && val.trim().length > 0 ? val : undefined;
}

function getQueryNumber(val: unknown): number | undefined {
  if (typeof val !== 'string' || val.trim() === '') return undefined;
  const n = Number(val);
  return Number.isFinite(n) ? n : undefined;
}

function getQueryBool(val: unknown): boolean | undefined {
  if (val === 'true') return true;
  if (val === 'false') return false;
  return undefined;
}

export function createApp(customStore?: MuseumStore) {
  const app = express();
  const store = customStore ?? new MuseumStore();

  const authService = new AuthService(store);
  const usersService = new UsersService(store);
  const artistsService = new ArtistsService(store);
  const artworksService = new ArtworksService(store);
  const collectionsService = new CollectionsService(store);
  const favoritesService = new FavoritesService(store);
  const shopService = new ShopService(store);
  const ordersService = new OrdersService(store);

  app.use(express.json({ limit: '1mb' }));
  app.use(authenticateOptional);

  // Swagger API Docs (CDN-backed so it works identically on localhost, AI Studio, and Vercel serverless)
  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.get(['/api/docs', '/api/docs/'], (_req, res) => {
    res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Art Museum API Documentation</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
    <style>
      body { margin: 0; background: #f8f5ee; }
      .topbar { background-color: #2b2823 !important; }
      .topbar .link { color: #f8f5ee !important; }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '/api/docs.json',
          dom_id: '#swagger-ui',
          deepLinking: true,
          presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
          layout: 'StandaloneLayout',
        });
      };
    </script>
  </body>
</html>`);
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      artists: store.db.artists.length,
      artworks: store.db.artworks.length,
      collections: store.db.collections.length,
    });
  });

  // Auth
  app.get('/api/auth/status', asyncHandler((req, res) => {
    res.json(authService.getStatus(req.user?.sub));
  }));

  app.post('/api/auth/register', asyncHandler((req, res) => {
    const dto = registerDto.parse(req.body);
    const result = authService.register(dto);
    setSessionCookie(req, res, result.token);
    res.status(201).json(result);
  }));

  app.post('/api/auth/claim-admin', asyncHandler((req, res) => {
    const dto = claimAdminDto.parse(req.body);
    const result = authService.claimAdmin(dto);
    setSessionCookie(req, res, result.token);
    res.status(201).json(result);
  }));

  app.post('/api/auth/login', asyncHandler((req, res) => {
    const dto = loginDto.parse(req.body);
    const result = authService.login(dto);
    setSessionCookie(req, res, result.token);
    res.json(result);
  }));

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, asyncHandler((req, res) => {
    res.json(authService.getMe(req.user!.sub));
  }));

  app.patch('/api/auth/profile', requireAuth, asyncHandler((req, res) => {
    const dto = updateProfileDto.parse(req.body);
    res.json(authService.updateProfile(req.user!.sub, dto));
  }));

  // Users (ADMIN only)
  app.get('/api/users', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const search = getQueryString(req.query.search);
    const roleRaw = getQueryString(req.query.role);
    const role = (roleRaw === 'VISITOR' || roleRaw === 'USER' || roleRaw === 'ADMIN') ? roleRaw as Role : undefined;
    res.json(usersService.findAll({ search, role }));
  }));

  app.patch('/api/users/:id/role', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateRoleDto.parse(req.body);
    res.json(usersService.updateRole(getParam(req.params.id), dto.role, req.user!.sub));
  }));

  app.delete('/api/users/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    res.json(usersService.remove(getParam(req.params.id), req.user!.sub));
  }));

  // Artists
  app.get('/api/artists', asyncHandler((req, res) => {
    const result = artistsService.findAll({
      search: getQueryString(req.query.search),
      movement: getQueryString(req.query.movement),
      country: getQueryString(req.query.country),
      period: getQueryString(req.query.period),
      featured: getQueryBool(req.query.featured),
      page: getQueryNumber(req.query.page),
      limit: getQueryNumber(req.query.limit),
    });
    res.json(result);
  }));

  app.get('/api/artists/:id', asyncHandler((req, res) => {
    res.json(artistsService.findOne(getParam(req.params.id)));
  }));

  app.post('/api/artists', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = createArtistDto.parse(req.body);
    const artist = artistsService.create({
      ...dto,
      deathDate: dto.deathDate ?? null,
      deathPlace: dto.deathPlace ?? null,
      portraitUrl: dto.portraitUrl ?? null,
      quote: dto.quote ?? '',
      featured: Boolean(dto.featured),
      visual: dto.visual ?? {
        style: 'renaissance',
        palette: ['#5D6B57', '#DFD5C3', '#8B7961', '#2B2A26'],
        motif: 'figure',
      },
    });
    res.status(201).json(artist);
  }));

  app.patch('/api/artists/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateArtistDto.parse(req.body);
    res.json(artistsService.update(getParam(req.params.id), dto));
  }));

  app.delete('/api/artists/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    res.json(artistsService.remove(getParam(req.params.id)));
  }));

  // Artworks
  app.get('/api/artworks/facets', (_req, res) => {
    res.json(artworksService.getFilterFacets());
  });

  app.get('/api/artworks', asyncHandler((req, res) => {
    const result = artworksService.findAll({
      search: getQueryString(req.query.search),
      period: getQueryString(req.query.period),
      movement: getQueryString(req.query.movement),
      country: getQueryString(req.query.country),
      artistId: getQueryString(req.query.artistId),
      collectionId: getQueryString(req.query.collectionId),
      yearFrom: getQueryNumber(req.query.yearFrom),
      yearTo: getQueryNumber(req.query.yearTo),
      popular: getQueryBool(req.query.popular),
      isLatest: getQueryBool(req.query.isLatest),
      page: getQueryNumber(req.query.page),
      limit: getQueryNumber(req.query.limit),
    });
    res.json(result);
  }));

  app.get('/api/artworks/:id', asyncHandler((req, res) => {
    res.json(artworksService.findOne(getParam(req.params.id)));
  }));

  app.post('/api/artworks', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = createArtworkDto.parse(req.body);
    const created = artworksService.create(dto);
    res.status(201).json(created);
  }));

  app.patch('/api/artworks/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateArtworkDto.parse(req.body);
    res.json(artworksService.update(getParam(req.params.id), dto));
  }));

  app.delete('/api/artworks/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    res.json(artworksService.remove(getParam(req.params.id)));
  }));

  // Collections
  app.get('/api/collections', (_req, res) => {
    res.json(collectionsService.findAll());
  });

  app.get('/api/collections/:id', asyncHandler((req, res) => {
    res.json(collectionsService.findOne(getParam(req.params.id)));
  }));

  app.post('/api/collections', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = createCollectionDto.parse(req.body);
    res.status(201).json(collectionsService.create(dto));
  }));

  app.patch('/api/collections/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateCollectionDto.parse(req.body);
    res.json(collectionsService.update(getParam(req.params.id), dto));
  }));

  app.delete('/api/collections/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    res.json(collectionsService.remove(getParam(req.params.id)));
  }));

  // Favorites
  app.get('/api/favorites', requireAuth, asyncHandler((req, res) => {
    res.json({
      ids: favoritesService.listIdsForUser(req.user!.sub),
      artworks: favoritesService.listForUser(req.user!.sub),
    });
  }));

  app.post('/api/favorites/:artworkId', requireAuth, asyncHandler((req, res) => {
    res.json(favoritesService.toggle(req.user!.sub, getParam(req.params.artworkId)));
  }));

  app.delete('/api/favorites/:artworkId', requireAuth, asyncHandler((req, res) => {
    res.json(favoritesService.remove(req.user!.sub, getParam(req.params.artworkId)));
  }));

  // Shop Products
  app.get('/api/products', asyncHandler((req, res) => {
    res.json(shopService.findAllProducts({
      category: getQueryString(req.query.category),
      search: getQueryString(req.query.search),
    }));
  }));

  app.get('/api/products/:id', asyncHandler((req, res) => {
    res.json(shopService.findProductById(getParam(req.params.id)));
  }));

  app.post('/api/products', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = createProductDto.parse(req.body);
    res.status(201).json(shopService.createProduct(dto));
  }));

  app.patch('/api/products/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateProductDto.parse(req.body);
    res.json(shopService.updateProduct(getParam(req.params.id), dto));
  }));

  app.delete('/api/products/:id', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    res.json(shopService.removeProduct(getParam(req.params.id)));
  }));

  // Cart (authenticated USER or ADMIN)
  app.get('/api/cart', requireAuth, asyncHandler((req, res) => {
    res.json(shopService.getCart(req.user!.sub));
  }));

  app.post('/api/cart', requireAuth, asyncHandler((req, res) => {
    const dto = cartAddDto.parse(req.body);
    res.json(shopService.addToCart(req.user!.sub, dto.productId, dto.quantity));
  }));

  app.patch('/api/cart/:productId', requireAuth, asyncHandler((req, res) => {
    const dto = cartUpdateDto.parse(req.body);
    res.json(shopService.updateCartQuantity(req.user!.sub, getParam(req.params.productId), dto.quantity));
  }));

  app.delete('/api/cart/:productId', requireAuth, asyncHandler((req, res) => {
    res.json(shopService.removeFromCart(req.user!.sub, getParam(req.params.productId)));
  }));

  app.delete('/api/cart', requireAuth, asyncHandler((req, res) => {
    res.json(shopService.clearCart(req.user!.sub));
  }));

  // Orders
  app.get('/api/orders', requireAuth, asyncHandler((req, res) => {
    res.json(ordersService.listForUser(req.user!.sub));
  }));

  app.post('/api/orders', requireAuth, asyncHandler((req, res) => {
    const dto = createOrderDto.parse(req.body);
    res.status(201).json(ordersService.createOrderFromCart(req.user!.sub, dto.shippingAddress));
  }));

  // Admin Console endpoints
  app.get('/api/admin/stats', requireAuth, requireRoles('ADMIN'), asyncHandler((_req, res) => {
    res.json(ordersService.getAdminStats());
  }));

  app.get('/api/admin/orders', requireAuth, requireRoles('ADMIN'), asyncHandler((_req, res) => {
    res.json(ordersService.listAll());
  }));

  app.patch('/api/admin/orders/:id/status', requireAuth, requireRoles('ADMIN'), asyncHandler((req, res) => {
    const dto = updateOrderStatusDto.parse(req.body);
    res.json(ordersService.updateStatus(getParam(req.params.id), dto.status));
  }));

  // API 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Centralized error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: 'Validation failed',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
      return;
    }
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('[Museum Server Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT ?? 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Art Museum server listening on http://localhost:${port}`);
    console.log(`Swagger API documentation at http://localhost:${port}/api/docs`);
  });
}

const isDirectRun = Boolean(
  process.argv[1] &&
  import.meta.url &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
);

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
