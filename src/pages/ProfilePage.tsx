import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, LogOut, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { getErrorMessage, museumApi } from '../lib/api.ts';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Order } from '../types.ts';

export function ProfilePage() {
  const { user, logout, updateProfile } = useAuth();
  const { favoriteArtworks, openViewer, toggleFavorite, notify } = useGallery();
  const { t } = usePreferences();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [orders, setOrders] = useState<Order[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setBio(user?.bio ?? '');
    if (user) {
      museumApi.listMyOrders().then(setOrders).catch(() => setOrders([]));
    }
  }, [user]);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, bio });
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(getErrorMessage(err, 'Could not update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="watercolor-paper pb-20">
      <div className="mx-auto max-w-[1200px] px-6 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#dfd7c8] pb-7 dark:border-[#2e3129] sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full font-serif text-3xl text-white shadow-sm"
              style={{ backgroundColor: user.avatarPalette?.[0] ?? '#53634f' }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#53634f] dark:text-[#c9a863]">
                {user.role}
              </p>
              <h1 className="font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {user.name}
              </h1>
              <p className="text-[13.5px] text-[#666055] dark:text-[#a8a296]">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-[#53634f] px-5 py-2 text-[13px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
              >
                <ShieldCheck className="h-4 w-4" />
                {t('nav.adminDashboard')}
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#cfc5b2] bg-white/80 px-5 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
            >
              <LogOut className="h-4 w-4" />
              {t('profile.signOut')}
            </button>
          </div>
        </div>

        {/* Quick Museum Links for newly registered members */}
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#53634f] px-4 py-2 text-[13px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
          >
            {t('about.open3d')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#cfc5b2] bg-[#f8f5ee] px-4 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
          >
            {t('nav.collections')}
          </Link>
          <Link
            to="/artists"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#cfc5b2] bg-[#f8f5ee] px-4 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
          >
            {t('nav.artists')}
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#cfc5b2] bg-[#f8f5ee] px-4 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#1e201b] dark:text-[#f0ebe0] dark:hover:bg-[#262922]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {t('nav.shop')}
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Edit Profile */}
          <form
            onSubmit={handleSave}
            className="h-fit space-y-4 rounded-2xl border border-[#dfd7c8] bg-[#f4efe5] p-6 dark:border-[#2e3129] dark:bg-[#1c1e1a] lg:col-span-4"
          >
            <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('profile.personalDetails')}
            </h2>
            <label className="block">
              <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
                {t('profile.displayName')}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cfc5b2] bg-white px-3.5 py-2 text-[14px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
              />
            </label>
            <label className="block">
              <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
                {t('profile.bio')}
              </span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cfc5b2] bg-white px-3.5 py-2 text-[14px] text-[#2b2823] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0]"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#53634f] py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] disabled:opacity-50 dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
            >
              {saving ? t('profile.saving') : t('profile.save')}
            </button>
          </form>

          {/* Favorites & Order History */}
          <div className="space-y-12 lg:col-span-8">
            <section>
              <h2 className="font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('profile.favorites')} ({favoriteArtworks.length})
              </h2>
              {favoriteArtworks.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/80 p-6 dark:border-[#2e3129] dark:bg-[#1c1e1a]">
                  <p className="text-[14px] text-[#666055] dark:text-[#a8a296]">
                    {t('profile.noFavorites')}
                  </p>
                  <Link
                    to="/gallery"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#53634f] px-5 py-2 text-[13px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
                  >
                    {t('hero.enter3d')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {favoriteArtworks.map((art) => (
                    <article key={art.id} className="group">
                      <div className="relative overflow-hidden rounded-xl border border-[#dfd7c8] dark:border-[#2e3129]">
                        <button
                          type="button"
                          onClick={() => openViewer(favoriteArtworks, art.id)}
                          className="block w-full"
                        >
                          <ArtworkVisual
                            src={art.imageUrl}
                            alt={art.title}
                            visual={art.visual}
                            title={art.title}
                            className="aspect-[4/3] w-full"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(art.id)}
                          aria-label="Remove favorite"
                          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#c96f63] text-white"
                        >
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </button>
                      </div>
                      <h3 className="mt-2 font-serif text-[18px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                        {art.title}
                      </h3>
                      <p className="text-[12px] text-[#666055] dark:text-[#a8a296]">{art.artistName}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('profile.orders')} ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/80 p-6 dark:border-[#2e3129] dark:bg-[#1c1e1a]">
                  <p className="text-[14px] text-[#666055] dark:text-[#a8a296]">
                    {t('profile.noOrders')}
                  </p>
                  <Link
                    to="/shop"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#cfc5b2] bg-white px-5 py-2 text-[13px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#393d33] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:hover:bg-[#2c2f27]"
                  >
                    {t('cart.browseShop')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/95 p-5 dark:border-[#2e3129] dark:bg-[#1c1e1a]/95"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ddcf] pb-3 dark:border-[#2e3129]">
                        <div>
                          <p className="tabular-nums font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                            {order.id}
                          </p>
                          <p className="text-[12px] text-[#666055] dark:text-[#a8a296]">
                            {new Date(order.createdAt).toLocaleDateString()} · {order.status}
                          </p>
                        </div>
                        <p className="tabular-nums font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                          ${order.totalAmount.toFixed(2)}
                        </p>
                      </div>
                      <ul className="mt-3 space-y-1 text-[13.5px] text-[#4d483f] dark:text-[#bfb9ac]">
                        {order.items.map((item) => (
                          <li key={item.productId} className="flex justify-between">
                            <span>{item.quantity} × {item.title}</span>
                            <span className="tabular-nums">${(item.price * item.quantity).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2.5 text-[12px] text-[#666055] dark:text-[#a8a296]">
                        {t('cart.address')}: {order.shippingAddress}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
