import * as Crypto from 'expo-crypto';

import type { User } from '../types/models';
import { api, ApiError, isNotFound } from './client';

interface UserRecord extends User {
  passwordHash: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hashPassword(email: string, password: string) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${normalizeEmail(email)}:${password}`,
  );
}

function toUser({ passwordHash, ...user }: UserRecord): User {
  return user;
}

async function findUserByEmail(email: string): Promise<UserRecord | undefined> {
  const normalized = normalizeEmail(email);
  try {
    const users = await api.get<UserRecord[]>(`/users?email=${encodeURIComponent(normalized)}`);
    return users.find((u) => u.email === normalized);
  } catch (error) {
    if (isNotFound(error)) return undefined;
    throw error;
  }
}

export async function loginRequest(email: string, password: string): Promise<User> {
  const record = await findUserByEmail(email);
  if (!record) {
    throw new ApiError('Invalid email or password.', 401);
  }

  const hash = await hashPassword(email, password);
  if (hash !== record.passwordHash) {
    throw new ApiError('Invalid email or password.', 401);
  }

  return toUser(record);
}

export async function registerRequest({ name, email, password }: RegisterData): Promise<User> {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new ApiError('An account with this email already exists.', 409);
  }

  const record = await api.post<UserRecord>('/users', {
    name: name.trim(),
    email: normalizeEmail(email),
    passwordHash: await hashPassword(email, password),
    createdAt: new Date().toISOString(),
  });

  return toUser(record);
}
