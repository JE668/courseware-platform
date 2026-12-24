/**
 * 认证授权模块
 * JWT + Casbin RBAC
 */

import bcrypt from 'bcryptjs';
import type { JWTPayload } from 'jose';
import { SignJWT, jwtVerify } from 'jose';
import type { Grade, Subject } from '../types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || '{{SECRET_8eoovdau}}_change_in_production'
);
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const BCRYPT_ROUNDS = 12;

export interface UserPayload extends JWTPayload {
  sub: string; // userId
  role: 'admin' | 'teacher' | 'student';
  name: string;
  subject?: Subject;
  grade?: Grade;
  permissions: string[];
  type?: 'access' | 'refresh'; // token type for refresh token validation
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAccessToken(payload: UserPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(JWT_SECRET);
}

export async function createRefreshToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId, type: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserPayload;
  } catch {
    return null;
  }
}

export async function generateTokenPair(user: {
  id: string;
  role: 'admin' | 'teacher' | 'student';
  name: string;
  subject?: Subject;
  grade?: Grade;
  permissions: string[];
}): Promise<TokenPair> {
  const payload: UserPayload = {
    sub: user.id,
    role: user.role,
    name: user.name,
    subject: user.subject,
    grade: user.grade,
    permissions: user.permissions,
  };
  const accessToken = await createAccessToken(payload);
  const refreshToken = await createRefreshToken(user.id);
  // 解析过期时间（近似）
  const expiresIn = 7 * 24 * 60 * 60; // 7天秒数
  return { accessToken, refreshToken, expiresIn };
}

export async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  const payload = await verifyToken(refreshToken);
  if (!payload || payload.type !== 'refresh') return null;
  // 这里应该从数据库查询用户最新信息
  const newPayload: UserPayload = {
    sub: payload.sub,
    role: payload.role,
    name: payload.name,
    subject: payload.subject,
    grade: payload.grade,
    permissions: payload.permissions,
  };
  return createAccessToken(newPayload);
}

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  return parts[1];
}
