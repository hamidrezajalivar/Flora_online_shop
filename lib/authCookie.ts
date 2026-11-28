import crypto from 'crypto';
import type { Address, Order, User } from '@/types/flora';
import { DEMO_ORDERS, DEMO_USER } from '@/lib/mockData';

export const AUTH_COOKIE_NAME = 'flora_session';

const SECRET =
  process.env.AUTH_COOKIE_SECRET || 'flora-botanical-dev-cookie-signing-key-2026';

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'CUSTOMER' | 'VIP_MEMBER';
  /** Optional JWT issued by Java Spring Boot, kept strictly inside the HttpOnly cookie */
  backendToken?: string;
  exp: number;
}

export function hashPassword(password: string, salt?: string): string {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedHex = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(derivedHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Isolated server-side demo registry used only when SPRING_BOOT_API_URL is unset.
const globalForAuth = globalThis as typeof globalThis & {
  __floraRegisteredUsers?: Map<string, { user: User; passwordHash: string }>;
  __floraUserOrders?: Map<string, Order[]>;
};

const registeredUsers =
  globalForAuth.__floraRegisteredUsers ??
  (globalForAuth.__floraRegisteredUsers = new Map<string, { user: User; passwordHash: string }>([
    [
      DEMO_USER.email.toLowerCase(),
      {
        user: { ...DEMO_USER, addresses: [...DEMO_USER.addresses] },
        passwordHash: hashPassword('Flora1234', 'flora-demo-salt-2026'),
      },
    ],
  ]));

const userOrders =
  globalForAuth.__floraUserOrders ??
  (globalForAuth.__floraUserOrders = new Map<string, Order[]>([
    [DEMO_USER.id, [...DEMO_ORDERS]],
  ]));

export function findUserByEmail(email: string) {
  return registeredUsers.get(email.trim().toLowerCase());
}

export function findUserById(userId: string): User | undefined {
  for (const entry of registeredUsers.values()) {
    if (entry.user.id === userId) {
      return entry.user;
    }
  }
  return undefined;
}

export function registerNewUser(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): User {
  const normalizedEmail = input.email.trim().toLowerCase();
  const newUser: User = {
    id: `usr-${Date.now()}`,
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: 'CUSTOMER',
    joinedAt: new Date().toISOString(),
    addresses: [],
  };
  registeredUsers.set(normalizedEmail, {
    user: newUser,
    passwordHash: hashPassword(input.password),
  });
  userOrders.set(newUser.id, []);
  return newUser;
}

export function getAddressesForUser(userId: string): Address[] {
  const user = findUserById(userId);
  return user ? [...user.addresses] : [];
}

export function addAddressForUser(
  userId: string,
  input: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }
): Address | null {
  const user = findUserById(userId);
  if (!user) return null;

  const shouldBeDefault = input.isDefault || user.addresses.length === 0;
  if (shouldBeDefault) {
    user.addresses = user.addresses.map((addr) => ({ ...addr, isDefault: false }));
  }

  const created: Address = {
    id: `addr-${Date.now()}`,
    title: input.title.trim(),
    recipientName: input.recipientName.trim(),
    phone: input.phone.trim(),
    province: input.province.trim(),
    city: input.city.trim(),
    postalAddress: input.postalAddress.trim(),
    postalCode: input.postalCode.trim() || '—',
    isDefault: shouldBeDefault,
  };

  user.addresses = [created, ...user.addresses];
  return created;
}

export function removeAddressForUser(userId: string, addressId: string): boolean {
  const user = findUserById(userId);
  if (!user) return false;
  const before = user.addresses.length;
  user.addresses = user.addresses.filter((addr) => addr.id !== addressId);
  if (user.addresses.length > 0 && !user.addresses.some((addr) => addr.isDefault)) {
    user.addresses[0] = { ...user.addresses[0], isDefault: true };
  }
  return user.addresses.length < before;
}

export function getOrdersForUser(userId: string): Order[] {
  return userOrders.get(userId) ?? [];
}

export function addOrderForUser(userId: string, order: Order): void {
  const existing = userOrders.get(userId) ?? [];
  userOrders.set(userId, [order, ...existing]);
}

function signPayload(encodedPayload: string): string {
  return crypto.createHmac('sha256', SECRET).update(encodedPayload).digest('base64url');
}

export function createSessionToken(user: User, backendToken?: string): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    ...(backendToken ? { backendToken } : {}),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = signPayload(encoded);

  const sigBuffer = Buffer.from(signature);
  const expBuffer = Buffer.from(expected);
  if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
