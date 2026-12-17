import crypto from 'crypto';

import type { AdminRole } from '@prisma/client';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';

export type AccessTokenPayload = {
  sub: string;
  role: AdminRole;
  type: 'access';
};

export type RefreshTokenPayload = {
  sub: string;
  jti: string;
  type: 'refresh';
};

export type IssuedRefreshToken = {
  token: string;
  tokenId: string;
  expiresAt: Date;
};

const parseDurationMs = (value: string): number => {
  const match = /^(\d+)([smhd])$/.exec(value.trim());

  if (match) {
    const amount = Number(match[1]);
    const unitMs: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return amount * unitMs[match[2]];
  }

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds > 0) return seconds * 1000;

  throw new Error(`Invalid duration value: ${value}`);
};

export const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export const signAccessToken = (admin: { id: string; role: AdminRole }): string => {
  const payload: AccessTokenPayload = { sub: admin.id, role: admin.role, type: 'access' };
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
  });
};

export const createRefreshToken = (adminId: string): IssuedRefreshToken => {
  const tokenId = crypto.randomUUID();
  const payload: RefreshTokenPayload = { sub: adminId, jti: tokenId, type: 'refresh' };
  const token = jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  });

  return {
    token,
    tokenId,
    expiresAt: new Date(Date.now() + parseDurationMs(env.jwtRefreshExpiresIn)),
  };
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as JwtPayload & Partial<AccessTokenPayload>;

  if (decoded.type !== 'access' || typeof decoded.sub !== 'string' || typeof decoded.role !== 'string') {
    throw new Error('Invalid access token payload');
  }

  return { sub: decoded.sub, role: decoded.role as AdminRole, type: 'access' };
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as JwtPayload & Partial<RefreshTokenPayload>;

  if (
    decoded.type !== 'refresh' ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.jti !== 'string'
  ) {
    throw new Error('Invalid refresh token payload');
  }

  return { sub: decoded.sub, jti: decoded.jti, type: 'refresh' };
};
