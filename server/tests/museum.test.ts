import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createInMemoryStore } from '../store.ts';
import { HttpError, hasRole, signJwt, verifyJwt } from '../auth.ts';
import { AuthService } from '../services/authService.ts';
import { UsersService } from '../services/usersService.ts';
import { ArtistsService } from '../services/artistsService.ts';
import { ArtworksService } from '../services/artworksService.ts';
import { CollectionsService } from '../services/collectionsService.ts';
import { FavoritesService } from '../services/favoritesService.ts';
import { ShopService } from '../services/shopService.ts';
import { OrdersService } from '../services/ordersService.ts';

describe('Art Museum Services & Security Guards', () => {
  let store: ReturnType<typeof createInMemoryStore>;
  let auth: AuthService;
  let users: UsersService;
  let artists: ArtistsService;
  let artworks: ArtworksService;
  let collections: CollectionsService;
  let favorites: FavoritesService;
  let shop: ShopService;
  let orders: OrdersService;

  beforeEach(() => {
    store = createInMemoryStore();
    auth = new AuthService(store);
    users = new UsersService(store);
    artists = new ArtistsService(store);
    artworks = new ArtworksService(store);
    collections = new CollectionsService(store);
    favorites = new FavoritesService(store);
    shop = new ShopService(store);
    orders = new OrdersService(store);
  });

  it('registers, authenticates, rejects bad password, and prevents duplicate emails', () => {
    const res = auth.register({
      name: 'Elena Rostova',
      email: 'elena@example.com',
      password: 'Password123!',
    });
    assert.equal(res.user.role, 'USER');
    assert.equal('passwordHash' in res.user, false);

    const decoded = verifyJwt(res.token);
    assert.equal(decoded.sub, res.user.id);
    assert.equal(decoded.role, 'USER');

    const loginRes = auth.login({ email: 'elena@example.com', password: 'Password123!' });
    assert.equal(loginRes.user.email, 'elena@example.com');

    assert.throws(
      () => auth.login({ email: 'elena@example.com', password: 'wrong' }),
      (err: unknown) => err instanceof HttpError && err.status === 401
    );

    assert.throws(
      () => auth.register({ name: 'Dup', email: 'elena@example.com', password: 'Password123!' }),
      (err: unknown) => err instanceof HttpError && err.status === 409
    );
  });

  it('enforces one-time admin claim and rejects a second claim', () => {
    const first = auth.claimAdmin({
      name: 'Chief Curator',
      email: 'curator@museum.org',
      password: 'CuratorPassword!99',
    });
    assert.equal(first.user.role, 'ADMIN');

    assert.throws(
      () =>
        auth.claimAdmin({
          name: 'Second Admin',
          email: 'other@museum.org',
          password: 'OtherPassword!99',
        }),
      (err: unknown) => err instanceof HttpError && err.status === 409
    );
  });

  it('enforces RBAC role checks for VISITOR, USER, and ADMIN', () => {
    assert.equal(hasRole(undefined, ['USER', 'ADMIN']), false);
    assert.equal(hasRole({ role: 'VISITOR' }, ['USER', 'ADMIN']), false);
    assert.equal(hasRole({ role: 'USER' }, ['ADMIN']), false);
    assert.equal(hasRole({ role: 'ADMIN' }, ['ADMIN']), true);

    const token = signJwt({ id: 'u1', email: 'u1@test.com', role: 'USER' });
    const payload = verifyJwt(token);
    assert.equal(hasRole(payload, ['USER', 'ADMIN']), true);
    assert.equal(hasRole(payload, ['ADMIN']), false);
  });

  it('manages users safely and prevents admin self-demotion or self-deletion', () => {
    const admin = auth.claimAdmin({
      name: 'Admin User',
      email: 'admin@museum.org',
      password: 'StrongPassword!1',
    });
    const member = auth.register({
      name: 'Member User',
      email: 'member@museum.org',
      password: 'StrongPassword!2',
    });

    assert.equal(users.findAll().length, 2);
    const promoted = users.updateRole(member.user.id, 'ADMIN', admin.user.id);
    assert.equal(promoted.role, 'ADMIN');

    assert.throws(
      () => users.updateRole(admin.user.id, 'USER', admin.user.id),
      (err: unknown) => err instanceof HttpError && err.status === 400
    );
    assert.throws(
      () => users.remove(admin.user.id, admin.user.id),
      (err: unknown) => err instanceof HttpError && err.status === 400
    );
    assert.throws(
      () => users.findById('nonexistent'),
      (err: unknown) => err instanceof HttpError && err.status === 404
    );
  });

  it('seeds at least 30 distinct artists with Leonardo da Vinci first and supports CRUD', () => {
    const list = artists.findAll({ limit: 50 });
    assert.ok(list.total >= 30);
    assert.equal(list.items[0].name, 'Leonardo da Vinci');

    const names = new Set(list.items.map((a) => a.name));
    assert.equal(names.size, list.items.length);

    const detail = artists.findOne('leonardo-da-vinci');
    assert.ok(detail.artworks.length >= 2);

    const created = artists.create({
      name: 'Hilma af Klint',
      birthDate: '26 Oct 1862',
      deathDate: '21 Oct 1944',
      birthPlace: 'Solna, Sweden',
      deathPlace: 'Danderyd, Sweden',
      country: 'Sweden',
      movement: 'Abstract Art',
      period: 'Modern Era',
      bio: 'Swedish pioneer of abstract painting known for luminous botanical geometries.',
      quote: 'The pictures were painted directly through me.',
      portraitUrl: null,
      featured: false,
      visual: { style: 'abstract', palette: ['#DFC58B', '#7B95AC', '#C99AA2', '#4F5A45'], motif: 'geometric' },
    });
    assert.equal(artists.findOne(created.id).name, 'Hilma af Klint');

    assert.throws(
      () => artists.create({
        name: 'Hilma af Klint',
        birthDate: '1862',
        deathDate: null,
        birthPlace: 'Sweden',
        deathPlace: null,
        country: 'Sweden',
        movement: 'Abstract Art',
        period: 'Modern Era',
        bio: 'Duplicate test biography entry.',
        quote: '',
        portraitUrl: null,
        featured: false,
        visual: { style: 'abstract', palette: ['#111', '#222', '#333', '#444'] },
      }),
      (err: unknown) => err instanceof HttpError && err.status === 409
    );

    artists.remove(created.id);
    assert.throws(() => artists.findOne(created.id), HttpError);
  });

  it('filters artworks by period, movement, country, year range, and handles CRUD', () => {
    const renaissance = artworks.findAll({ period: 'Renaissance' });
    assert.ok(renaissance.items.length >= 5);
    assert.ok(renaissance.items.every((w) => w.period === 'Renaissance'));

    const ranged = artworks.findAll({ yearFrom: 1870, yearTo: 1910 });
    assert.ok(ranged.items.length >= 5);
    assert.ok(ranged.items.every((w) => w.year >= 1870 && w.year <= 1910));

    const facets = artworks.getFilterFacets();
    assert.ok(facets.movements.includes('Impressionism'));
    assert.ok(facets.countries.includes('Italy'));

    const added = artworks.create({
      title: 'Study of Light',
      artistId: 'artist-leonardo',
      year: 1495,
      period: 'Renaissance',
      movement: 'High Renaissance',
      country: 'Italy',
      medium: 'Silverpoint on paper',
      location: 'Archive Vault',
      description: 'An archival study exploring chiaroscuro across draped silk.',
    });
    assert.equal(added.artistName, 'Leonardo da Vinci');

    const updated = artworks.update(added.id, { location: 'East Gallery' });
    assert.equal(updated.location, 'East Gallery');

    artworks.remove(added.id);
    assert.throws(
      () => artworks.findOne(added.id),
      (err: unknown) => err instanceof HttpError && err.status === 404
    );
  });

  it('manages curated collections and resolves related artworks', () => {
    const all = collections.findAll();
    assert.ok(all.length >= 8);

    const imp = collections.findOne('impressionism');
    assert.ok(imp.artworks.length >= 4);

    const col = collections.create({
      title: 'Northern Light',
      description: 'Quiet rooms and radiant northern horizons across Scandinavia.',
      artworkIds: ['art-sunlight-blue-room'],
    });
    assert.equal(collections.findOne(col.id).artworks.length, 1);
    collections.remove(col.id);
    assert.throws(() => collections.findOne(col.id), HttpError);
  });

  it('toggles user favorites and rejects unknown artwork ids', () => {
    const user = auth.register({
      name: 'Collector',
      email: 'collector@museum.org',
      password: 'Password123!',
    });

    const added = favorites.toggle(user.user.id, 'art-starry-night');
    assert.equal(added.favorited, true);
    assert.equal(favorites.listForUser(user.user.id).length, 1);

    const removed = favorites.toggle(user.user.id, 'art-starry-night');
    assert.equal(removed.favorited, false);
    assert.equal(favorites.listForUser(user.user.id).length, 0);

    assert.throws(
      () => favorites.add(user.user.id, 'missing-id'),
      (err: unknown) => err instanceof HttpError && err.status === 404
    );
  });

  it('supports shop cart quantities, stock validation, checkout, and admin stats', () => {
    const user = auth.register({
      name: 'Patron',
      email: 'patron@museum.org',
      password: 'Password123!',
    });

    const product = shop.findAllProducts({ category: 'Art Prints' })[0];
    const initialStock = product.stock;

    const cartAfterAdd = shop.addToCart(user.user.id, product.id, 2);
    assert.equal(cartAfterAdd.totalItems, 2);
    assert.equal(cartAfterAdd.subtotal, Number((product.price * 2).toFixed(2)));

    assert.throws(
      () => shop.addToCart(user.user.id, product.id, initialStock + 10),
      (err: unknown) => err instanceof HttpError && err.status === 400
    );

    const order = orders.createOrderFromCart(user.user.id, '42 Gallery Terrace, Florence');
    assert.equal(order.status, 'Pending');
    assert.equal(order.totalAmount, Number((product.price * 2).toFixed(2)));
    assert.equal(shop.getCart(user.user.id).totalItems, 0);
    assert.equal(shop.findProductById(product.id).stock, initialStock - 2);

    const shipped = orders.updateStatus(order.id, 'Shipped');
    assert.equal(shipped.status, 'Shipped');

    assert.throws(
      () => orders.createOrderFromCart(user.user.id, '42 Gallery Terrace, Florence'),
      (err: unknown) => err instanceof HttpError && err.status === 400
    );

    const stats = orders.getAdminStats();
    assert.equal(stats.totals.orders, 1);
    assert.equal(stats.totals.revenue, order.totalAmount);
    assert.ok(stats.totals.artists >= 30);
  });
});
