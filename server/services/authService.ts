import crypto from 'crypto';
import { MuseumStore } from '../store.ts';
import {
  HttpError,
  hashPassword,
  isEnvAdminPasscodeConfigured,
  signJwt,
  toPublicUser,
  verifyEnvAdminPasscode,
  verifyPassword,
} from '../auth.ts';
import type { PublicUser, User } from '../types.ts';

const DEFAULT_AVATAR_PALETTES = [
  ['#7C8F77', '#E7E1CF'],
  ['#7B95AC', '#F2ECE0'],
  ['#B69D72', '#4F5A45'],
  ['#9E5C50', '#E8DEB7'],
];

export class AuthService {
  constructor(private store: MuseumStore) {}

  getStatus(userId?: string) {
    const hasAdmin = this.store.db.adminClaimed || this.store.db.users.some((u) => u.role === 'ADMIN');
    const envConfigured = isEnvAdminPasscodeConfigured();
    const currentUser = userId ? this.store.db.users.find((u) => u.id === userId) : undefined;
    return {
      adminSetupRequired: !hasAdmin && !envConfigured,
      envAdminPasscodeConfigured: envConfigured,
      user: currentUser ? toPublicUser(currentUser) : null,
    };
  }

  register(input: { name: string; email: string; password: string }): { token: string; user: PublicUser } {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = this.store.db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    const user: User = {
      id: `user-${crypto.randomUUID()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'USER',
      passwordHash: hashPassword(input.password),
      bio: 'Museum member and admirer of fine art.',
      avatarPalette: DEFAULT_AVATAR_PALETTES[this.store.db.users.length % DEFAULT_AVATAR_PALETTES.length],
      createdAt: new Date().toISOString(),
    };

    this.store.db.users.push(user);
    this.store.persist();

    return {
      token: signJwt(user),
      user: toPublicUser(user),
    };
  }

  claimAdmin(input: { name: string; email: string; password: string }): { token: string; user: PublicUser } {
    const envConfigured = isEnvAdminPasscodeConfigured();
    if (envConfigured) {
      throw new HttpError(403, 'Administrator passcode is already configured via environment');
    }
    const alreadyClaimed =
      this.store.db.adminClaimed || this.store.db.users.some((u) => u.role === 'ADMIN');
    if (alreadyClaimed) {
      throw new HttpError(409, 'The administrator account has already been claimed');
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = this.store.db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    const adminUser: User = {
      id: `user-${crypto.randomUUID()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'ADMIN',
      passwordHash: hashPassword(input.password),
      bio: 'Chief Curator & Digital Museum Administrator.',
      avatarPalette: ['#53634F', '#EAE3BE'],
      createdAt: new Date().toISOString(),
    };

    this.store.db.users.push(adminUser);
    this.store.db.adminClaimed = true;
    this.store.persist();

    return {
      token: signJwt(adminUser),
      user: toPublicUser(adminUser),
    };
  }

  login(input: { email: string; password: string }): { token: string; user: PublicUser } {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = this.store.db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (user && verifyPassword(input.password, user.passwordHash)) {
      return { token: signJwt(user), user: toPublicUser(user) };
    }

    if (isEnvAdminPasscodeConfigured() && verifyEnvAdminPasscode(input.password)) {
      let admin = this.store.db.users.find((u) => u.email.toLowerCase() === normalizedEmail && u.role === 'ADMIN');
      if (!admin) {
        admin = {
          id: `admin-${crypto.randomUUID()}`,
          name: 'Museum Administrator',
          email: normalizedEmail,
          role: 'ADMIN',
          passwordHash: hashPassword(input.password),
          bio: 'Digital Museum Administrator.',
          avatarPalette: ['#53634F', '#EAE3BE'],
          createdAt: new Date().toISOString(),
        };
        this.store.db.users.push(admin);
        this.store.db.adminClaimed = true;
        this.store.persist();
      }
      return { token: signJwt(admin), user: toPublicUser(admin) };
    }

    throw new HttpError(401, 'Invalid email or password');
  }

  getMe(userId: string): PublicUser {
    const user = this.store.db.users.find((u) => u.id === userId);
    if (!user) throw new HttpError(404, 'User not found');
    return toPublicUser(user);
  }

  updateProfile(userId: string, input: { name?: string; bio?: string }): PublicUser {
    const user = this.store.db.users.find((u) => u.id === userId);
    if (!user) throw new HttpError(404, 'User not found');
    if (input.name !== undefined) user.name = input.name.trim();
    if (input.bio !== undefined) user.bio = input.bio.trim();
    this.store.persist();
    return toPublicUser(user);
  }
}
