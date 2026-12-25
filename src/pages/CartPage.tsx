import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { getErrorMessage, museumApi } from '../lib/api.ts';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';

export function CartPage() {
  const { user } = useAuth();
  const { cart, updateCartQty, removeFromCart, refreshCart, notify } = useGallery();
  const { t } = usePreferences();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="watercolor-paper mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <ShoppingBag className="h-10 w-10 text-[#7c8f77] dark:text-[#c9a863]" strokeWidth={1.4} />
        <h1 className="mt-4 font-serif text-4xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
          {t('cart.signInTitle')}
        </h1>
        <p className="mt-2 text-[14.5px] text-[#666055] dark:text-[#a8a296]">
          {t('cart.signInSub')}
        </p>
        <Link
          to="/auth"
          className="mt-6 rounded-full bg-[#53634f] px-6 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
        >
          {t('cart.signInBtn')}
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (shippingAddress.trim().length < 6) {
      setError('Please enter a full shipping address.');
      return;
    }
    setSubmitting(true);
    try {
      const order = await museumApi.placeOrder(shippingAddress.trim());
      await refreshCart();
      notify(`Order ${order.id} placed successfully.`, 'success');
      navigate('/profile');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="watercolor-paper pb-20">
      <div className="mx-auto max-w-[1200px] px-6 pt-12 sm:px-8">
        <div className="border-b border-[#dfd7c8] pb-6 dark:border-[#2e3129]">
          <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
            {t('shop.title')}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2.5rem,4.5vw,3.8rem)] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
            {t('cart.title')}
          </h1>
        </div>

        {cart.items.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl text-[#4d483f] dark:text-[#bfb9ac]">{t('cart.empty')}</p>
            <Link
              to="/shop"
              className="mt-6 inline-block rounded-full bg-[#53634f] px-6 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
            >
              {t('cart.browseShop')}
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {cart.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/95 p-4 dark:border-[#2e3129] dark:bg-[#1c1e1a]/95 sm:flex-row sm:items-center"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#dfd7c8] dark:border-[#32352c]">
                    <ArtworkVisual
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      visual={item.product.visual}
                      title={item.product.title}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] text-[#53634f] dark:text-[#c9a863]">
                      {t(`shop.cat.${item.product.category}`)}
                    </p>
                    <h2 className="truncate font-serif text-[21px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {item.product.title}
                    </h2>
                    <p className="tabular-nums text-[13px] text-[#666055] dark:text-[#a8a296]">
                      ${item.product.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-[#cfc5b2] bg-white dark:border-[#393d33] dark:bg-[#22241f]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1.5 text-[#2b2823] dark:text-[#f0ebe0]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums min-w-[26px] text-center text-[13px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="px-2.5 py-1.5 text-[#2b2823] dark:text-[#f0ebe0]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="tabular-nums min-w-[70px] text-right font-serif text-xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      ${item.lineTotal.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      aria-label="Remove item"
                      className="rounded-full p-2 text-[#776f63] hover:bg-[#f2e4e1] hover:text-[#842f26] dark:text-[#a8a296] dark:hover:bg-[#3a221f] dark:hover:text-[#f2aba3]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCheckout}
              className="h-fit rounded-2xl border border-[#dfd7c8] bg-[#f4efe5] p-6 dark:border-[#2e3129] dark:bg-[#1c1e1a] lg:col-span-5"
            >
              <h2 className="font-serif text-2xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                {t('cart.summary')}
              </h2>
              <dl className="mt-4 space-y-2.5 border-y border-[#dfd7c8] py-4 text-[14px] dark:border-[#2e3129]">
                <div className="flex justify-between">
                  <dt className="text-[#666055] dark:text-[#a8a296]">
                    {t('cart.items')} ({cart.totalItems})
                  </dt>
                  <dd className="tabular-nums text-[#2b2823] dark:text-[#f0ebe0]">
                    ${cart.subtotal.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666055] dark:text-[#a8a296]">{t('cart.shipping')}</dt>
                  <dd className="text-[#53634f] dark:text-[#c9a863]">{t('cart.free')}</dd>
                </div>
                <div className="flex justify-between pt-2 text-[17px] font-medium">
                  <dt className="text-[#2b2823] dark:text-[#f0ebe0]">{t('cart.total')}</dt>
                  <dd className="tabular-nums font-serif text-2xl text-[#2b2823] dark:text-[#f0ebe0]">
                    ${cart.subtotal.toFixed(2)}
                  </dd>
                </div>
              </dl>

              <label className="mt-5 block">
                <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
                  {t('cart.address')}
                </span>
                <textarea
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder={t('cart.addressPlaceholder')}
                  className="mt-1.5 w-full rounded-xl border border-[#cfc5b2] bg-white px-3.5 py-2.5 text-[14px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]"
                />
              </label>

              {error && (
                <p className="mt-3 rounded-lg border border-[#d8b4af] bg-[#f8ecea] px-3 py-2 text-[13px] text-[#842f26] dark:border-[#6e3a34] dark:bg-[#321e1c] dark:text-[#f2aba3]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full rounded-full bg-[#53634f] px-6 py-3 text-[14px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#42503e] disabled:opacity-50 dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
              >
                {submitting ? t('cart.placing') : t('cart.placeOrder')}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
