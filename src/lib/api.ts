import axios from 'axios';
import type {
  AdminStats,
  Artist,
  Artwork,
  CartResponse,
  Collection,
  Order,
  OrderStatus,
  Product,
  Role,
  User,
} from '../types.ts';

// Keep auth token strictly in JS memory (never localStorage/sessionStorage).
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});

export function getErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; details?: { message: string }[] } | undefined;
    if (data && typeof data === 'object') {
      if (data.details?.length) return `${data.error ?? 'Validation error'}: ${data.details[0].message}`;
      if (data.error) return data.error;
    }
    if (err.response?.status === 500) return 'Server error — please try again.';
    if (err.response?.status === 404) return 'API endpoint not found.';
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export const museumApi = {
  // Auth
  authStatus: () =>
    api
      .get<{ adminSetupRequired: boolean; envAdminPasscodeConfigured: boolean; user?: User | null }>('/auth/status')
      .then((r) => r.data),
  register: (payload: { name: string; email: string; password: string }) =>
    api.post<{ token: string; user: User }>('/auth/register', payload).then((r) => r.data),
  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    api.post<{ token: string; user: User }>('/auth/claim-admin', payload).then((r) => r.data),
  login: (payload: { email: string; password: string }) =>
    api.post<{ token: string; user: User }>('/auth/login', payload).then((r) => r.data),
  logout: () => api.post<{ ok: boolean }>('/auth/logout').then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
  updateProfile: (payload: { name?: string; bio?: string }) =>
    api.patch<User>('/auth/profile', payload).then((r) => r.data),

  // Artists
  listArtists: (params?: { search?: string; movement?: string; country?: string; featured?: boolean; page?: number; limit?: number }) =>
    api.get<{ items: Artist[]; total: number; page: number; limit: number }>('/artists', { params }).then((r) => r.data),
  getArtist: (idOrSlug: string) => api.get<Artist>(`/artists/${idOrSlug}`).then((r) => r.data),
  createArtist: (payload: Partial<Artist>) => api.post<Artist>('/artists', payload).then((r) => r.data),
  updateArtist: (id: string, payload: Partial<Artist>) => api.patch<Artist>(`/artists/${id}`, payload).then((r) => r.data),
  deleteArtist: (id: string) => api.delete(`/artists/${id}`).then((r) => r.data),

  // Artworks
  listArtworks: (params?: {
    search?: string;
    period?: string;
    movement?: string;
    country?: string;
    artistId?: string;
    collectionId?: string;
    yearFrom?: number;
    yearTo?: number;
    popular?: boolean;
    isLatest?: boolean;
    page?: number;
    limit?: number;
  }) => api.get<{ items: Artwork[]; total: number; page: number; limit: number }>('/artworks', { params }).then((r) => r.data),
  getFacets: () =>
    api.get<{ periods: string[]; movements: string[]; countries: string[]; years: { min: number; max: number } }>('/artworks/facets').then((r) => r.data),
  getArtwork: (idOrSlug: string) => api.get<Artwork>(`/artworks/${idOrSlug}`).then((r) => r.data),
  createArtwork: (payload: Partial<Artwork>) => api.post<Artwork>('/artworks', payload).then((r) => r.data),
  updateArtwork: (id: string, payload: Partial<Artwork>) => api.patch<Artwork>(`/artworks/${id}`, payload).then((r) => r.data),
  deleteArtwork: (id: string) => api.delete(`/artworks/${id}`).then((r) => r.data),

  // Collections
  listCollections: () => api.get<Collection[]>('/collections').then((r) => r.data),
  getCollection: (idOrSlug: string) => api.get<Collection>(`/collections/${idOrSlug}`).then((r) => r.data),
  createCollection: (payload: Partial<Collection>) => api.post<Collection>('/collections', payload).then((r) => r.data),
  updateCollection: (id: string, payload: Partial<Collection>) => api.patch<Collection>(`/collections/${id}`, payload).then((r) => r.data),
  deleteCollection: (id: string) => api.delete(`/collections/${id}`).then((r) => r.data),

  // Favorites
  listFavorites: () => api.get<{ ids: string[]; artworks: Artwork[] }>('/favorites').then((r) => r.data),
  toggleFavorite: (artworkId: string) => api.post<{ favorited: boolean; artworkId: string }>(`/favorites/${artworkId}`).then((r) => r.data),

  // Products & Cart
  listProducts: (params?: { category?: string; search?: string }) =>
    api.get<Product[]>('/products', { params }).then((r) => r.data),
  createProduct: (payload: Partial<Product>) => api.post<Product>('/products', payload).then((r) => r.data),
  updateProduct: (id: string, payload: Partial<Product>) => api.patch<Product>(`/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),

  getCart: () => api.get<CartResponse>('/cart').then((r) => r.data),
  addToCart: (productId: string, quantity = 1) =>
    api.post<CartResponse>('/cart', { productId, quantity }).then((r) => r.data),
  updateCartQty: (productId: string, quantity: number) =>
    api.patch<CartResponse>(`/cart/${productId}`, { quantity }).then((r) => r.data),
  removeFromCart: (productId: string) =>
    api.delete<CartResponse>(`/cart/${productId}`).then((r) => r.data),
  clearCart: () => api.delete<CartResponse>('/cart').then((r) => r.data),

  // Orders & Admin
  listMyOrders: () => api.get<Order[]>('/orders').then((r) => r.data),
  placeOrder: (shippingAddress: string) => api.post<Order>('/orders', { shippingAddress }).then((r) => r.data),
  adminStats: () => api.get<AdminStats>('/admin/stats').then((r) => r.data),
  adminUsers: (params?: { search?: string; role?: Role }) => api.get<User[]>('/users', { params }).then((r) => r.data),
  adminUpdateRole: (id: string, role: Role) => api.patch<User>(`/users/${id}/role`, { role }).then((r) => r.data),
  adminDeleteUser: (id: string) => api.delete(`/users/${id}`).then((r) => r.data),
  adminOrders: () => api.get<Order[]>('/admin/orders').then((r) => r.data),
  adminUpdateOrderStatus: (id: string, status: OrderStatus) =>
    api.patch<Order>(`/admin/orders/${id}/status`, { status }).then((r) => r.data),
};
