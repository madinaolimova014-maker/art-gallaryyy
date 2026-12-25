import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { museumApi } from '../lib/api.ts';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { ArtworkVisual } from '../components/ArtworkVisual.tsx';
import type { Product } from '../types.ts';

const CATEGORIES = ['All', 'Art Prints', 'Posters', 'Art Books', 'Selected Collections'];

export function ShopPage() {
  const { addToCart } = useGallery();
  const { t } = usePreferences();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    museumApi
      .listProducts({ category: category !== 'All' ? category : undefined })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [category]);

  const openDetail = (p: Product) => {
    setSelected(p);
    setQty(1);
  };

  return (
    <div className="watercolor-paper pb-20">
      <section className="mx-auto max-w-[1360px] px-6 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#dfd7c8] pb-7 dark:border-[#2e3129] md:flex-row md:items-end">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#53634f] dark:text-[#c9a863]">
              {t('shop.kicker')}
            </p>
            <h1 className="mt-1 font-serif text-[clamp(2.8rem,5vw,4.2rem)] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
              {t('shop.title')}
            </h1>
            <p className="mt-2 max-w-xl text-[15px] text-[#575249] dark:text-[#a8a296]">
              {t('shop.sub')}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-full border border-[#d6ccb9] bg-[#f1ebe0] p-1 dark:border-[#32352c] dark:bg-[#1e201b]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
                  category === cat
                    ? 'bg-[#53634f] text-[#f8f5ee] dark:bg-[#c9a863] dark:text-[#181612]'
                    : 'text-[#5a554c] hover:text-[#2b2823] dark:text-[#a8a296] dark:hover:text-[#f0ebe0]'
                }`}
              >
                {t(`shop.cat.${cat}`)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#ebe4d7] dark:bg-[#22241f]" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#dfd7c8] bg-[#f8f5ee]/95 shadow-sm transition-shadow hover:shadow-md dark:border-[#2e3129] dark:bg-[#1c1e1a]/95 dark:shadow-[0_10px_28px_rgba(0,0,0,0.3)]"
              >
                <button
                  type="button"
                  onClick={() => openDetail(product)}
                  className="aspect-[4/4] overflow-hidden bg-[#ebe4d7] text-left dark:bg-[#23251f]"
                >
                  <ArtworkVisual
                    src={product.imageUrl}
                    alt={product.title}
                    visual={product.visual}
                    title={product.title}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </button>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-[11.5px] text-[#53634f] dark:text-[#c9a863]">
                      {t(`shop.cat.${product.category}`)} · {product.artistName}
                    </p>
                    <button
                      type="button"
                      onClick={() => openDetail(product)}
                      className="mt-1 text-left font-serif text-[21px] font-medium leading-snug text-[#2b2823] hover:text-[#53634f] dark:text-[#f0ebe0] dark:hover:text-[#c9a863]"
                    >
                      {product.title}
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#e5ddcf] pt-3.5 dark:border-[#2e3129]">
                    <span className="tabular-nums font-serif text-[22px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      ${product.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1)}
                      disabled={product.stock === 0}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#53634f] px-4 py-2 text-[12.5px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#42503e] disabled:opacity-45 dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {product.stock === 0 ? t('shop.soldOut') : t('shop.add')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#181613]/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-[820px] overflow-hidden rounded-[24px] border border-[#d6ccb9] bg-[#f8f5ee] shadow-2xl dark:border-[#32352c] dark:bg-[#1c1e1a] md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close product detail"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ccb9] bg-[#f8f5ee]/90 text-[#2b2823] dark:border-[#393d33] dark:bg-[#22241f]/90 dark:text-[#f0ebe0]"
              >
                <X className="h-4 w-4" />
              </button>

              <ArtworkVisual
                src={selected.imageUrl}
                alt={selected.title}
                visual={selected.visual}
                title={selected.title}
                className="aspect-square h-full w-full md:aspect-auto"
              />

              <div className="flex flex-col justify-between p-7">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#53634f] dark:text-[#c9a863]">
                    {t(`shop.cat.${selected.category}`)}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                    {selected.title}
                  </h2>
                  <p className="mt-1 text-[13.5px] text-[#666055] dark:text-[#a8a296]">{selected.artistName}</p>
                  <p className="tabular-nums mt-4 font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                    ${selected.price.toFixed(2)}
                  </p>
                  <p className="mt-4 text-[14px] leading-relaxed text-[#4b463d] dark:text-[#bfb9ac]">
                    {selected.description}
                  </p>
                  <dl className="mt-5 space-y-2 border-y border-[#e2dacb] py-3.5 text-[13px] dark:border-[#2e3129]">
                    <div className="flex justify-between">
                      <dt className="text-[#666055] dark:text-[#a8a296]">{t('shop.dimensions')}</dt>
                      <dd className="text-[#2b2823] dark:text-[#f0ebe0]">{selected.dimensions}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#666055] dark:text-[#a8a296]">{t('shop.material')}</dt>
                      <dd className="text-[#2b2823] dark:text-[#f0ebe0]">{selected.material}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#666055] dark:text-[#a8a296]">{t('shop.availability')}</dt>
                      <dd className="tabular-nums text-[#53634f] dark:text-[#c9a863]">
                        {selected.stock} {t('shop.inStock')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-[#cfc5b2] bg-white dark:border-[#393d33] dark:bg-[#22241f]">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="px-3 py-2 text-[#2b2823] dark:text-[#f0ebe0]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="tabular-nums min-w-[28px] text-center text-[13.5px] font-medium text-[#2b2823] dark:text-[#f0ebe0]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(selected.stock, q + 1))}
                      aria-label="Increase quantity"
                      className="px-3 py-2 text-[#2b2823] dark:text-[#f0ebe0]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await addToCart(selected.id, qty);
                      setSelected(null);
                    }}
                    disabled={selected.stock === 0}
                    className="flex-1 rounded-full bg-[#53634f] px-5 py-2.5 text-[13.5px] font-medium text-[#f8f5ee] hover:bg-[#42503e] dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
                  >
                    {t('shop.addToCart')}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
