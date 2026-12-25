export type Role = 'VISITOR' | 'USER' | 'ADMIN';

export interface ArtVisualMeta {
  style:
    | 'renaissance'
    | 'nocturne'
    | 'watergarden'
    | 'portrait'
    | 'cubism'
    | 'surrealism'
    | 'impressionism'
    | 'botanical'
    | 'landscape'
    | 'goldleaf'
    | 'baroque'
    | 'modern'
    | 'wave'
    | 'abstract';
  palette: [string, string, string, string];
  motif?: 'horizon' | 'figure' | 'floral' | 'geometric' | 'spiral' | 'arch' | 'waves' | 'sun' | 'still-life';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  bio: string;
  avatarPalette: string[];
  createdAt: string;
}

export interface Artist {
  id: string;
  slug: string;
  name: string;
  birthDate: string;
  deathDate: string | null;
  birthPlace: string;
  deathPlace: string | null;
  country: string;
  movement: string;
  period: string;
  bio: string;
  quote: string;
  portraitUrl: string | null;
  visual: ArtVisualMeta;
  featured: boolean;
  sortOrder: number;
  artworkCount?: number;
  artworks?: Artwork[];
}

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  artistId: string;
  artistName: string;
  year: number;
  yearDisplay: string;
  period: string;
  movement: string;
  country: string;
  medium: string;
  dimensions: string;
  location: string;
  description: string;
  historicalBackground: string;
  interestingFacts: string[];
  quote: string;
  imageUrl: string | null;
  visual: ArtVisualMeta;
  collectionIds: string[];
  popular: boolean;
  isLatest: boolean;
  createdAt: string;
  relatedArtworks?: Artwork[];
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  curatorialNote: string;
  coverImageUrl: string | null;
  visual: ArtVisualMeta;
  artworkIds: string[];
  featured: boolean;
  sortOrder: number;
  artworkCount?: number;
  artworks?: Artwork[];
}

export type ProductCategory = 'Art Prints' | 'Posters' | 'Art Books' | 'Selected Collections';

export interface Product {
  id: string;
  title: string;
  artistName: string;
  category: ProductCategory;
  price: number;
  description: string;
  dimensions: string;
  material: string;
  stock: number;
  imageUrl: string | null;
  visual: ArtVisualMeta;
  featured: boolean;
  createdAt: string;
}

export interface CartResponse {
  items: {
    productId: string;
    quantity: number;
    product: Product;
    lineTotal: number;
  }[];
  subtotal: number;
  totalItems: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: {
    productId: string;
    title: string;
    price: number;
    quantity: number;
    category: ProductCategory;
  }[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totals: {
    users: number;
    artists: number;
    artworks: number;
    collections: number;
    products: number;
    orders: number;
    favorites: number;
    revenue: number;
  };
  recentUsers: User[];
  recentOrders: Order[];
  activitySeries: {
    day: string;
    visitors: number;
    favorites: number;
  }[];
}
