import { MuseumStore } from '../store.ts';
import { HttpError, toPublicUser } from '../auth.ts';
import type { PublicUser, Role } from '../types.ts';

export class UsersService {
  constructor(private store: MuseumStore) {}

  findAll(options?: { search?: string; role?: Role }): PublicUser[] {
    let list = [...this.store.db.users];
    if (options?.role) {
      list = list.filter((u) => u.role === options.role);
    }
    if (options?.search) {
      const q = options.search.trim().toLowerCase();
      list = list.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    return list
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublicUser);
  }

  findById(id: string): PublicUser {
    const user = this.store.db.users.find((u) => u.id === id);
    if (!user) throw new HttpError(404, 'User not found');
    return toPublicUser(user);
  }

  updateRole(id: string, role: Role, actingAdminId: string): PublicUser {
    const user = this.store.db.users.find((u) => u.id === id);
    if (!user) throw new HttpError(404, 'User not found');
    if (user.id === actingAdminId && role !== 'ADMIN') {
      throw new HttpError(400, 'Administrators cannot revoke their own admin role');
    }
    user.role = role;
    this.store.persist();
    return toPublicUser(user);
  }

  remove(id: string, actingAdminId: string): { deleted: true; id: string } {
    if (id === actingAdminId) {
      throw new HttpError(400, 'Administrators cannot delete their own account');
    }
    const idx = this.store.db.users.findIndex((u) => u.id === id);
    if (idx === -1) throw new HttpError(404, 'User not found');
    this.store.db.users.splice(idx, 1);
    this.store.db.favorites = this.store.db.favorites.filter((f) => f.userId !== id);
    delete this.store.db.carts[id];
    this.store.persist();
    return { deleted: true, id };
  }
}
