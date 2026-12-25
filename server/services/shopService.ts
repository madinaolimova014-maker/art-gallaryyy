import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Product, ProductCategory } from '../types.ts';

export interface HydratedCartItem {
  productId: string;
  quantity: number;
  product: Product;
  lineTotal: number;
}

export class ShopService {
  constructor(private store: MuseumStore) {}

  findAllProducts(params?: { category?: string; search?: string }): Product[] {
    let items = [...this.store.db.products];
    if (params?.category && params.category !== 'All') {
      items = items.filter((p) => p.category.toLowerCase() === params.category!.toLowerCase());
    }
    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.artistName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return items;
  }

  findProductById(id: string): Product {
    const product = this.store.db.products.find((p) => p.id === id);
    if (!product) throw new HttpError(404, 'Product not found');
    return product;
  }

  createProduct(
    input: Partial<Product> & {
      title: string;
      artistName: string;
      category: ProductCategory;
      price: number;
      description: string;
      stock: number;
    }
  ): Product {
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title,
      artistName: input.artistName,
      category: input.category,
      price: input.price,
      description: input.description,
      dimensions: input.dimensions ?? '50 × 70 cm',
      material: input.material ?? 'Archival Cotton Paper',
      stock: input.stock,
      imageUrl: input.imageUrl ?? null,
      visual: input.visual ?? {
        style: 'impressionism',
        palette: ['#7C8F77', '#E7E1CF', '#7B95AC', '#4F5A45'],
        motif: 'still-life',
      },
      featured: Boolean(input.featured),
      createdAt: new Date().toISOString(),
    };

    this.store.db.products.unshift(product);
    this.store.persist();
    return product;
  }

  updateProduct(id: string, input: Partial<Product>): Product {
    const product = this.store.db.products.find((p) => p.id === id);
    if (!product) throw new HttpError(404, 'Product not found');
    Object.assign(product, input);
    this.store.persist();
    return product;
  }

  removeProduct(id: string): { deleted: true; id: string } {
    const idx = this.store.db.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new HttpError(404, 'Product not found');
    this.store.db.products.splice(idx, 1);
    Object.keys(this.store.db.carts).forEach((uid) => {
      this.store.db.carts[uid] = this.store.db.carts[uid].filter((i) => i.productId !== id);
    });
    this.store.persist();
    return { deleted: true, id };
  }

  getCart(userId: string): { items: HydratedCartItem[]; subtotal: number; totalItems: number } {
    const rawItems = this.store.db.carts[userId] ?? [];
    const items: HydratedCartItem[] = [];
    for (const raw of rawItems) {
      const product = this.store.db.products.find((p) => p.id === raw.productId);
      if (product) {
        items.push({
          productId: product.id,
          quantity: raw.quantity,
          product,
          lineTotal: Number((product.price * raw.quantity).toFixed(2)),
        });
      }
    }
    const subtotal = Number(items.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    return { items, subtotal, totalItems };
  }

  addToCart(userId: string, productId: string, quantity: number) {
    const product = this.findProductById(productId);
    if (quantity <= 0) throw new HttpError(400, 'Quantity must be at least 1');
    const current = this.store.db.carts[userId] ?? [];
    const existing = current.find((i) => i.productId === productId);
    const nextQty = (existing?.quantity ?? 0) + quantity;
    if (nextQty > product.stock) {
      throw new HttpError(400, `Only ${product.stock} left in stock`);
    }
    if (existing) {
      existing.quantity = nextQty;
    } else {
      current.push({ productId, quantity });
    }
    this.store.db.carts[userId] = current;
    this.store.persist();
    return this.getCart(userId);
  }

  updateCartQuantity(userId: string, productId: string, quantity: number) {
    const current = this.store.db.carts[userId] ?? [];
    if (quantity <= 0) {
      this.store.db.carts[userId] = current.filter((i) => i.productId !== productId);
      this.store.persist();
      return this.getCart(userId);
    }
    const product = this.findProductById(productId);
    if (quantity > product.stock) {
      throw new HttpError(400, `Only ${product.stock} left in stock`);
    }
    const existing = current.find((i) => i.productId === productId);
    if (!existing) throw new HttpError(404, 'Item not in cart');
    existing.quantity = quantity;
    this.store.persist();
    return this.getCart(userId);
  }

  removeFromCart(userId: string, productId: string) {
    const current = this.store.db.carts[userId] ?? [];
    this.store.db.carts[userId] = current.filter((i) => i.productId !== productId);
    this.store.persist();
    return this.getCart(userId);
  }

  clearCart(userId: string) {
    this.store.db.carts[userId] = [];
    this.store.persist();
    return this.getCart(userId);
  }
}
