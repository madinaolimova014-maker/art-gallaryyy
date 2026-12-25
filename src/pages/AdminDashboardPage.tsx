import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { getErrorMessage, museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import type {
  AdminStats,
  Artist,
  Artwork,
  Collection,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  Role,
  User,
} from '../types.ts';

type Tab = 'overview' | 'artists' | 'artworks' | 'collections' | 'users' | 'products' | 'orders';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PRODUCT_CATEGORIES: ProductCategory[] = ['Art Prints', 'Posters', 'Art Books', 'Selected Collections'];

const SIDEBAR_ITEMS: { id: Tab; labelKey: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', labelKey: 'admin.dashboard', icon: LayoutDashboard },
  { id: 'artists', labelKey: 'admin.artists', icon: UserRound },
  { id: 'artworks', labelKey: 'admin.artworks', icon: ImageIcon },
  { id: 'collections', labelKey: 'admin.collections', icon: BookOpen },
  { id: 'users', labelKey: 'admin.users', icon: Users },
  { id: 'products', labelKey: 'admin.shop', icon: ShoppingBag },
  { id: 'orders', labelKey: 'admin.orders', icon: Package },
];

const INPUT_CLASS =
  'rounded-xl border border-[#d6ccb9] bg-white px-3 py-2 text-[13.5px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]';

const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-1.5 rounded-full bg-[#53634f] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]';

const CARD_CLASS =
  'rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee] dark:border-[#2e3129] dark:bg-[#1c1e1a]';

export function AdminDashboardPage() {
  const { notify, refreshCatalog } = useGallery();
  const { t, theme } = usePreferences();
  const isDark = theme === 'dark';

  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick create form states
  const [newArtist, setNewArtist] = useState({ name: '', birthDate: '', birthPlace: '', country: '', movement: 'Impressionism', period: '19th Century', bio: '' });
  const [newArtwork, setNewArtwork] = useState({ title: '', artistId: '', year: '1890', period: '19th Century', movement: 'Impressionism', country: 'France', medium: 'Oil on canvas', location: 'Museum Vault', description: '' });
  const [newCollection, setNewCollection] = useState({ title: '', subtitle: '', description: '' });
  const [newProduct, setNewProduct] = useState<{ title: string; artistName: string; category: ProductCategory; price: string; stock: string; description: string }>({
    title: '', artistName: '', category: 'Art Prints', price: '75', stock: '20', description: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, a, w, c, u, p, o] = await Promise.all([
        museumApi.adminStats(),
        museumApi.listArtists({ limit: 100 }),
        museumApi.listArtworks({ limit: 100 }),
        museumApi.listCollections(),
        museumApi.adminUsers(),
        museumApi.listProducts(),
        museumApi.adminOrders(),
      ]);
      setStats(s);
      setArtists(a.items);
      setArtworks(w.items);
      setCollections(c);
      setUsers(u);
      setProducts(p);
      setOrders(o);
      if (a.items.length > 0) {
        setNewArtwork((prev) => ({ ...prev, artistId: prev.artistId || a.items[0].id }));
      }
    } catch (err) {
      notify(getErrorMessage(err, 'Failed to load admin console.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateArtist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await museumApi.createArtist(newArtist);
      setNewArtist({ name: '', birthDate: '', birthPlace: '', country: '', movement: 'Impressionism', period: '19th Century', bio: '' });
      notify('Artist added to roster.', 'success');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteArtist = async (id: string) => {
    try {
      await museumApi.deleteArtist(id);
      notify('Artist deleted.', 'info');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleCreateArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await museumApi.createArtwork({
        ...newArtwork,
        year: Number(newArtwork.year) || 1900,
      });
      setNewArtwork({ title: '', artistId: artists[0]?.id ?? '', year: '1890', period: '19th Century', movement: 'Impressionism', country: 'France', medium: 'Oil on canvas', location: 'Museum Vault', description: '' });
      notify('Artwork catalogued.', 'success');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteArtwork = async (id: string) => {
    try {
      await museumApi.deleteArtwork(id);
      notify('Artwork removed.', 'info');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await museumApi.createCollection(newCollection);
      setNewCollection({ title: '', subtitle: '', description: '' });
      notify('Collection created.', 'success');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      await museumApi.deleteCollection(id);
      notify('Collection removed.', 'info');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await museumApi.createProduct({
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
      });
      setNewProduct({ title: '', artistName: '', category: 'Art Prints', price: '75', stock: '20', description: '' });
      notify('Shop product added.', 'success');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await museumApi.deleteProduct(id);
      notify('Product removed.', 'info');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await museumApi.adminUpdateRole(userId, role);
      notify('User role updated.', 'success');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await museumApi.adminUpdateOrderStatus(orderId, status);
      notify(`Order ${orderId} set to ${status}.`, 'success');
      await loadAll();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const chartStroke = isDark ? '#c9a863' : '#53634f';
  const chartFillStart = isDark ? '#c9a863' : '#7c8f77';
  const chartGrid = isDark ? '#2e3129' : '#e6dfd1';
  const chartTick = isDark ? '#a8a296' : '#666055';

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#f4f1ea] dark:bg-[#141512]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-[#dfd7c8] bg-[#ebe5d8]/75 p-4 dark:border-[#2e3129] dark:bg-[#181915] lg:min-h-[calc(100vh-72px)] lg:w-[236px] lg:border-b-0 lg:border-r lg:p-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#666055] dark:text-[#c9a863]">
            {t('admin.console')}
          </p>
          <nav className="mt-3 flex gap-1.5 overflow-x-auto lg:flex-col">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#6d7f66] text-[#f8f5ee] shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                      : 'text-[#4d483f] hover:bg-[#e1d9c9] dark:text-[#bfb9ac] dark:hover:bg-[#23251f]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  {t(item.labelKey)}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5 sm:p-8">
          {loading || !stats ? (
            <div className="py-20 text-center font-serif text-2xl text-[#666055] dark:text-[#a8a296]">
              …
            </div>
          ) : tab === 'overview' ? (
            <div className="space-y-8">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.dashboard')}
              </h1>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: t('admin.totalUsers'), value: stats.totals.users },
                  { label: t('admin.artworks'), value: stats.totals.artworks },
                  { label: t('admin.artists'), value: stats.totals.artists },
                  { label: t('admin.orders'), value: stats.totals.orders },
                ].map((kpi) => (
                  <div key={kpi.label} className={`${CARD_CLASS} p-5 shadow-xs`}>
                    <p className="text-[12.5px] text-[#666055] dark:text-[#a8a296]">{kpi.label}</p>
                    <p className="tabular-nums mt-1 font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <div className={`${CARD_CLASS} p-6 xl:col-span-8`}>
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {t('admin.activity')}
                    </h2>
                    <span className="tabular-nums text-[12.5px] text-[#53634f] dark:text-[#c9a863]">
                      {t('admin.revenue')}: ${stats.totals.revenue.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-5 h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.activitySeries}>
                        <defs>
                          <linearGradient id="museumArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={chartFillStart} stopOpacity={0.38} />
                            <stop offset="100%" stopColor={chartFillStart} stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                        <XAxis dataKey="day" tick={{ fill: chartTick, fontSize: 12 }} />
                        <YAxis tick={{ fill: chartTick, fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#1c1e1a' : '#f8f5ee',
                            borderColor: isDark ? '#32352c' : '#dfd7c8',
                            color: isDark ? '#f0ebe0' : '#2b2823',
                            borderRadius: '12px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="visitors"
                          stroke={chartStroke}
                          strokeWidth={2}
                          fill="url(#museumArea)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`${CARD_CLASS} p-6 xl:col-span-4`}>
                  <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                    {t('admin.recentUsers')}
                  </h2>
                  <ul className="mt-4 divide-y divide-[#e8e1d3] dark:divide-[#2a2d25]">
                    {stats.recentUsers.length === 0 ? (
                      <li className="py-4 text-[13.5px] text-[#666055] dark:text-[#a8a296]">
                        No registered users yet.
                      </li>
                    ) : (
                      stats.recentUsers.map((u) => (
                        <li key={u.id} className="flex items-center justify-between gap-2 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                              {u.name}
                            </p>
                            <p className="truncate text-[12px] text-[#666055] dark:text-[#a8a296]">
                              {u.email}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11.5px] font-medium text-[#53634f] dark:text-[#c9a863]">
                            {u.role}
                          </span>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>

              <div className={`${CARD_CLASS} p-6`}>
                <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                  {t('admin.recentOrders')}
                </h2>
                {stats.recentOrders.length === 0 ? (
                  <p className="mt-3 text-[14px] text-[#666055] dark:text-[#a8a296]">
                    No orders recorded yet.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-[13.5px]">
                      <thead className="border-b border-[#e5ddcf] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:text-[#a8a296]">
                        <tr>
                          <th className="py-2.5">Order ID</th>
                          <th className="py-2.5">Member</th>
                          <th className="py-2.5">{t('cart.total')}</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ece6d9] dark:divide-[#2a2d25]">
                        {stats.recentOrders.map((o) => (
                          <tr key={o.id}>
                            <td className="tabular-nums py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                              {o.id}
                            </td>
                            <td className="py-3 text-[#4d483f] dark:text-[#bfb9ac]">{o.userName}</td>
                            <td className="tabular-nums py-3 text-[#2b2823] dark:text-[#f0ebe0]">
                              ${o.totalAmount.toFixed(2)}
                            </td>
                            <td className="py-3 text-[#53634f] dark:text-[#c9a863]">{o.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'artists' ? (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.artists')}
              </h1>
              <form
                onSubmit={handleCreateArtist}
                className={`${CARD_CLASS} grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3`}
              >
                <input required placeholder="Artist full name" value={newArtist.name} onChange={(e) => setNewArtist({ ...newArtist, name: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Birth date (e.g. 15 Apr 1452)" value={newArtist.birthDate} onChange={(e) => setNewArtist({ ...newArtist, birthDate: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Birth place" value={newArtist.birthPlace} onChange={(e) => setNewArtist({ ...newArtist, birthPlace: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Country" value={newArtist.country} onChange={(e) => setNewArtist({ ...newArtist, country: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Movement" value={newArtist.movement} onChange={(e) => setNewArtist({ ...newArtist, movement: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Historical Period" value={newArtist.period} onChange={(e) => setNewArtist({ ...newArtist, period: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Short biography (min 10 chars)" value={newArtist.bio} onChange={(e) => setNewArtist({ ...newArtist, bio: e.target.value })} className={`${INPUT_CLASS} sm:col-span-2`} />
                <button type="submit" className={BTN_PRIMARY}>
                  <Plus className="h-4 w-4" /> Add Artist
                </button>
              </form>

              <div className={`${CARD_CLASS} overflow-x-auto`}>
                <table className="w-full min-w-[680px] text-left text-[13.5px]">
                  <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Movement</th>
                      <th className="px-4 py-3">Country</th>
                      <th className="px-4 py-3">Lifespan</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                    {artists.map((a) => (
                      <tr key={a.id}>
                        <td className="px-4 py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">{a.name}</td>
                        <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{a.movement}</td>
                        <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{a.country}</td>
                        <td className="tabular-nums px-4 py-3 text-[#666055] dark:text-[#a8a296]">
                          {a.birthDate} — {a.deathDate ?? t('artists.present')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => handleDeleteArtist(a.id)} aria-label={`Delete ${a.name}`} className="rounded-md p-1.5 text-[#7a6d62] hover:bg-[#f6e3df] hover:text-[#842f26] dark:text-[#a8a296] dark:hover:bg-[#3a221f] dark:hover:text-[#f2aba3]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'artworks' ? (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.artworks')}
              </h1>
              <form
                onSubmit={handleCreateArtwork}
                className={`${CARD_CLASS} grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3`}
              >
                <input required placeholder="Artwork title" value={newArtwork.title} onChange={(e) => setNewArtwork({ ...newArtwork, title: e.target.value })} className={INPUT_CLASS} />
                <select value={newArtwork.artistId} onChange={(e) => setNewArtwork({ ...newArtwork, artistId: e.target.value })} className={INPUT_CLASS}>
                  {artists.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <input required type="number" placeholder="Year" value={newArtwork.year} onChange={(e) => setNewArtwork({ ...newArtwork, year: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Period" value={newArtwork.period} onChange={(e) => setNewArtwork({ ...newArtwork, period: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Movement" value={newArtwork.movement} onChange={(e) => setNewArtwork({ ...newArtwork, movement: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Country" value={newArtwork.country} onChange={(e) => setNewArtwork({ ...newArtwork, country: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Medium" value={newArtwork.medium} onChange={(e) => setNewArtwork({ ...newArtwork, medium: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Museum / Location" value={newArtwork.location} onChange={(e) => setNewArtwork({ ...newArtwork, location: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Description (min 10 chars)" value={newArtwork.description} onChange={(e) => setNewArtwork({ ...newArtwork, description: e.target.value })} className={`${INPUT_CLASS} sm:col-span-2`} />
                <button type="submit" className={BTN_PRIMARY}>
                  <Plus className="h-4 w-4" /> Add Artwork
                </button>
              </form>

              <div className={`${CARD_CLASS} overflow-x-auto`}>
                <table className="w-full min-w-[680px] text-left text-[13.5px]">
                  <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Artist</th>
                      <th className="px-4 py-3">Year</th>
                      <th className="px-4 py-3">Movement</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                    {artworks.map((w) => (
                      <tr key={w.id}>
                        <td className="px-4 py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">{w.title}</td>
                        <td className="px-4 py-3 text-[#4d483f] dark:text-[#bfb9ac]">{w.artistName}</td>
                        <td className="tabular-nums px-4 py-3 text-[#666055] dark:text-[#a8a296]">{w.year}</td>
                        <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{w.movement}</td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => handleDeleteArtwork(w.id)} aria-label={`Delete ${w.title}`} className="rounded-md p-1.5 text-[#7a6d62] hover:bg-[#f6e3df] hover:text-[#842f26] dark:text-[#a8a296] dark:hover:bg-[#3a221f] dark:hover:text-[#f2aba3]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'collections' ? (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.collections')}
              </h1>
              <form
                onSubmit={handleCreateCollection}
                className={`${CARD_CLASS} grid gap-3 p-5 sm:grid-cols-3`}
              >
                <input required placeholder="Collection title" value={newCollection.title} onChange={(e) => setNewCollection({ ...newCollection, title: e.target.value })} className={INPUT_CLASS} />
                <input placeholder="Subtitle" value={newCollection.subtitle} onChange={(e) => setNewCollection({ ...newCollection, subtitle: e.target.value })} className={INPUT_CLASS} />
                <button type="submit" className={BTN_PRIMARY}>
                  <Plus className="h-4 w-4" /> Add Collection
                </button>
                <input required placeholder="Description (min 10 chars)" value={newCollection.description} onChange={(e) => setNewCollection({ ...newCollection, description: e.target.value })} className={`${INPUT_CLASS} sm:col-span-3`} />
              </form>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {collections.map((c) => (
                  <div key={c.id} className={`${CARD_CLASS} flex items-start justify-between p-5`}>
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                        {c.title}
                      </h2>
                      <p className="text-[12.5px] text-[#53634f] dark:text-[#c9a863]">
                        {c.artworkCount ?? c.artworkIds.length} {t('home.artworksCount')}
                      </p>
                      <p className="mt-2 line-clamp-2 text-[13px] text-[#666055] dark:text-[#a8a296]">
                        {c.description}
                      </p>
                    </div>
                    <button type="button" onClick={() => handleDeleteCollection(c.id)} aria-label={`Delete ${c.title}`} className="rounded-md p-1.5 text-[#7a6d62] hover:bg-[#f6e3df] hover:text-[#842f26] dark:text-[#a8a296] dark:hover:bg-[#3a221f] dark:hover:text-[#f2aba3]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'users' ? (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.users')}
              </h1>
              <div className={`${CARD_CLASS} overflow-x-auto`}>
                <table className="w-full min-w-[600px] text-left text-[13.5px]">
                  <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">{u.name}</td>
                        <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                            className="rounded-lg border border-[#d6ccb9] bg-white px-2.5 py-1 text-[12.5px] text-[#2b2823] dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
                          >
                            <option value="VISITOR">VISITOR</option>
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="tabular-nums px-4 py-3 text-[#666055] dark:text-[#a8a296]">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'products' ? (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.shop')}
              </h1>
              <form
                onSubmit={handleCreateProduct}
                className={`${CARD_CLASS} grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3`}
              >
                <input required placeholder="Product title" value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Artist name" value={newProduct.artistName} onChange={(e) => setNewProduct({ ...newProduct, artistName: e.target.value })} className={INPUT_CLASS} />
                <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value as ProductCategory })} className={INPUT_CLASS}>
                  {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{t(`shop.cat.${c}`)}</option>)}
                </select>
                <input required type="number" step="0.01" placeholder="Price ($)" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className={INPUT_CLASS} />
                <input required type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className={INPUT_CLASS} />
                <input required placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className={INPUT_CLASS} />
                <button type="submit" className={`${BTN_PRIMARY} lg:col-span-3`}>
                  <Plus className="h-4 w-4" /> Add Shop Product
                </button>
              </form>

              <div className={`${CARD_CLASS} overflow-x-auto`}>
                <table className="w-full min-w-[660px] text-left text-[13.5px]">
                  <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">{p.title}</td>
                        <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{t(`shop.cat.${p.category}`)}</td>
                        <td className="tabular-nums px-4 py-3 text-[#2b2823] dark:text-[#f0ebe0]">${p.price.toFixed(2)}</td>
                        <td className="tabular-nums px-4 py-3 text-[#666055] dark:text-[#a8a296]">{p.stock}</td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => handleDeleteProduct(p.id)} aria-label={`Delete ${p.title}`} className="rounded-md p-1.5 text-[#7a6d62] hover:bg-[#f6e3df] hover:text-[#842f26] dark:text-[#a8a296] dark:hover:bg-[#3a221f] dark:hover:text-[#f2aba3]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('admin.orders')}
              </h1>
              {orders.length === 0 ? (
                <p className="text-[14.5px] text-[#666055] dark:text-[#a8a296]">
                  No museum shop orders placed yet.
                </p>
              ) : (
                <div className={`${CARD_CLASS} overflow-x-auto`}>
                  <table className="w-full min-w-[680px] text-left text-[13.5px]">
                    <thead className="border-b border-[#dfd7c8] bg-[#f1ebe0] text-[11.5px] uppercase tracking-[0.12em] text-[#666055] dark:border-[#2e3129] dark:bg-[#23251f] dark:text-[#a8a296]">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">{t('cart.total')}</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">{t('cart.address')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e6dfd1] dark:divide-[#2a2d25]">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="tabular-nums px-4 py-3 font-medium text-[#2b2823] dark:text-[#f0ebe0]">{o.id}</td>
                          <td className="px-4 py-3 text-[#4d483f] dark:text-[#bfb9ac]">{o.userName}</td>
                          <td className="tabular-nums px-4 py-3 text-[#2b2823] dark:text-[#f0ebe0]">${o.totalAmount.toFixed(2)}</td>
                          <td className="px-4 py-3">
                            <select
                              value={o.status}
                              onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderStatus)}
                              className="rounded-lg border border-[#d6ccb9] bg-white px-2.5 py-1 text-[12.5px] text-[#2b2823] dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
                            >
                              {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-[#666055] dark:text-[#a8a296]">{o.shippingAddress}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
