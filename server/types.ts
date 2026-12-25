export type Role = 'VISITOR' | 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  passwordHash: string;
  bio: string;
  avatarPalette: string[];
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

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

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  category: ProductCategory;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface Favorite {
  userId: string;
  artworkId: string;
  createdAt: string;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

export interface MuseumDatabase {
  users: User[];
  artists: Artist[];
  artworks: Artwork[];
  collections: Collection[];
  products: Product[];
  favorites: Favorite[];
  carts: Record<string, CartItem[]>;
  orders: Order[];
  adminClaimed: boolean;
}
