import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import { HttpError } from '../auth.ts';
import type { Order, OrderStatus } from '../types.ts';

export class OrdersService {
  constructor(private store: MuseumStore) {}

  createOrderFromCart(userId: string, shippingAddress: string): Order {
    const user = this.store.db.users.find((u) => u.id === userId);
    if (!user) throw new HttpError(404, 'User not found');

    const cartItems = this.store.db.carts[userId] ?? [];
    if (cartItems.length === 0) {
      throw new HttpError(400, 'Your shopping cart is empty');
    }

    const orderItems = cartItems.map((ci) => {
      const product = this.store.db.products.find((p) => p.id === ci.productId);
      if (!product) throw new HttpError(404, `Product ${ci.productId} no longer exists`);
      if (ci.quantity > product.stock) {
        throw new HttpError(400, `Insufficient stock for ${product.title}`);
      }
      return {
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: ci.quantity,
        category: product.category,
      };
    });

    // Deduct stock after all validations succeed
    for (const item of orderItems) {
      const product = this.store.db.products.find((p) => p.id === item.productId);
      if (product) product.stock -= item.quantity;
    }

    const totalAmount = Number(
      orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
    );
    const now = new Date().toISOString();

    const order: Order = {
      id: `ORD-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      items: orderItems,
      totalAmount,
      status: 'Pending',
      shippingAddress: shippingAddress.trim(),
      createdAt: now,
      updatedAt: now,
    };

    this.store.db.orders.unshift(order);
    this.store.db.carts[userId] = [];
    this.store.persist();
    return order;
  }

  listForUser(userId: string): Order[] {
    return this.store.db.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  listAll(): Order[] {
    return [...this.store.db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  updateStatus(orderId: string, status: OrderStatus): Order {
    const order = this.store.db.orders.find((o) => o.id === orderId);
    if (!order) throw new HttpError(404, 'Order not found');
    order.status = status;
    order.updatedAt = new Date().toISOString();
    this.store.persist();
    return order;
  }

  getAdminStats() {
    const db = this.store.db;
    const totalRevenue = Number(
      db.orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0)
        .toFixed(2)
    );

    const recentUsers = [...db.users]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6)
      .map(({ passwordHash: _, ...rest }) => rest);

    const recentOrders = [...db.orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);

    const activitySeries = [
      { day: 'Week 1', visitors: 320, favorites: 42 },
      { day: 'Week 2', visitors: 485, favorites: 68 },
      { day: 'Week 3', visitors: 412, favorites: 54 },
      { day: 'Week 4', visitors: 610, favorites: 89 },
      { day: 'Week 5', visitors: 548, favorites: 76 },
      { day: 'Week 6', visitors: 692, favorites: 104 },
    ];

    return {
      totals: {
        users: db.users.length,
        artists: db.artists.length,
        artworks: db.artworks.length,
        collections: db.collections.length,
        products: db.products.length,
        orders: db.orders.length,
        favorites: db.favorites.length,
        revenue: totalRevenue,
      },
      recentUsers,
      recentOrders,
      activitySeries,
    };
  }
}
