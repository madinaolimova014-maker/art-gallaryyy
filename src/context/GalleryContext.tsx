import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getErrorMessage, museumApi } from '../lib/api.ts';
import { useAuth } from './AuthContext.tsx';
import type { Artist, Artwork, CartResponse } from '../types.ts';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface ViewerState {
  open: boolean;
  artworks: Artwork[];
  activeIndex: number;
}

interface GalleryContextValue {
  favoriteIds: Set<string>;
  favoriteArtworks: Artwork[];
  cart: CartResponse;
  artists: Artist[];
  allArtworks: Artwork[];
  viewer: ViewerState;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: number) => void;
  openViewer: (artworks: Artwork[], startArtworkId?: string) => void;
  closeViewer: () => void;
  setViewerIndex: (index: number) => void;
  toggleFavorite: (artworkId: string) => Promise<boolean>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartQty: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
}

const EMPTY_CART: CartResponse = { items: [], subtotal: 0, totalItems: 0 };

const GalleryContext = createContext<GalleryContextValue | null>(null);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteArtworks, setFavoriteArtworks] = useState<Artwork[]>([]);
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [allArtworks, setAllArtworks] = useState<Artwork[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [viewer, setViewer] = useState<ViewerState>({ open: false, artworks: [], activeIndex: 0 });

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [artistRes, artworkRes] = await Promise.all([
        museumApi.listArtists({ limit: 100 }),
        museumApi.listArtworks({ limit: 100 }),
      ]);
      setArtists(artistRes.items);
      setAllArtworks(artworkRes.items);
    } catch {
      // Handled by individual pages
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      const data = await museumApi.getCart();
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      setFavoriteArtworks([]);
      setCart(EMPTY_CART);
      return;
    }
    Promise.all([museumApi.listFavorites(), museumApi.getCart()])
      .then(([favData, cartData]) => {
        setFavoriteIds(new Set(favData.ids));
        setFavoriteArtworks(favData.artworks);
        setCart(cartData);
      })
      .catch(() => {
        // Ignore silent sync error
      });
  }, [user]);

  const openViewer = useCallback(
    (artworksList: Artwork[], startArtworkId?: string) => {
      const pool = artworksList.length > 0 ? artworksList : allArtworks;
      if (pool.length === 0) return;
      const idx = startArtworkId ? pool.findIndex((a) => a.id === startArtworkId) : 0;
      setViewer({
        open: true,
        artworks: pool,
        activeIndex: idx >= 0 ? idx : 0,
      });
    },
    [allArtworks]
  );

  const closeViewer = useCallback(() => {
    setViewer((prev) => ({ ...prev, open: false }));
  }, []);

  const setViewerIndex = useCallback((index: number) => {
    setViewer((prev) => {
      const len = prev.artworks.length;
      if (len === 0) return prev;
      const wrapped = ((index % len) + len) % len;
      return { ...prev, activeIndex: wrapped };
    });
  }, []);

  const toggleFavorite = useCallback(
    async (artworkId: string) => {
      if (!user) {
        notify('Sign in to save artworks to your favorites.', 'info');
        return false;
      }
      try {
        const res = await museumApi.toggleFavorite(artworkId);
        const favData = await museumApi.listFavorites();
        setFavoriteIds(new Set(favData.ids));
        setFavoriteArtworks(favData.artworks);
        notify(
          res.favorited ? 'Saved to your favorites collection.' : 'Removed from favorites.',
          'success'
        );
        return res.favorited;
      } catch (err) {
        notify(getErrorMessage(err, 'Could not update favorite.'), 'error');
        return false;
      }
    },
    [user, notify]
  );

  const addToCart = useCallback(
    async (productId: string, quantity = 1) => {
      if (!user) {
        notify('Please sign in to add museum items to your cart.', 'info');
        return;
      }
      try {
        const updated = await museumApi.addToCart(productId, quantity);
        setCart(updated);
        notify('Added to your museum cart.', 'success');
      } catch (err) {
        notify(getErrorMessage(err, 'Could not add item to cart.'), 'error');
      }
    },
    [user, notify]
  );

  const updateCartQty = useCallback(
    async (productId: string, quantity: number) => {
      if (!user) return;
      try {
        const updated = await museumApi.updateCartQty(productId, quantity);
        setCart(updated);
      } catch (err) {
        notify(getErrorMessage(err, 'Could not update quantity.'), 'error');
      }
    },
    [user, notify]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!user) return;
      try {
        const updated = await museumApi.removeFromCart(productId);
        setCart(updated);
        notify('Item removed from cart.', 'info');
      } catch (err) {
        notify(getErrorMessage(err, 'Could not remove item.'), 'error');
      }
    },
    [user, notify]
  );

  return (
    <GalleryContext.Provider
      value={{
        favoriteIds,
        favoriteArtworks,
        cart,
        artists,
        allArtworks,
        viewer,
        toasts,
        notify,
        dismissToast,
        openViewer,
        closeViewer,
        setViewerIndex,
        toggleFavorite,
        addToCart,
        updateCartQty,
        removeFromCart,
        refreshCart,
        refreshCatalog,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const ctx = useContext(GalleryContext);
  if (!ctx) throw new Error('useGallery must be used inside GalleryProvider');
  return ctx;
}
