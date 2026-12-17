import type { AdminRole, Prisma } from '@prisma/client';

import prisma from '../config/db.config.js';
import AppError from '../utils/AppError.util.js';
import { comparePassword } from '../utils/password.util.js';
import {
  createRefreshToken,
  hashToken,
  signAccessToken,
  verifyRefreshToken,
} from '../utils/token.util.js';

const publicAdminSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  permissions: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AdminSelect;

type PublicAdmin = Prisma.AdminGetPayload<{ select: typeof publicAdminSelect }>;

const issueTokens = async (admin: { id: string; role: AdminRole }) => {
  const accessToken = signAccessToken(admin);
  const refresh = createRefreshToken(admin.id);

  await prisma.refreshToken.create({
    data: {
      id: refresh.tokenId,
      adminId: admin.id,
      tokenHash: hashToken(refresh.token),
      expiresAt: refresh.expiresAt,
    },
  });

  return { accessToken, refreshToken: refresh.token };
};

export class AdminAuthService {
  static async login(email: string, password: string) {
    const admin = await prisma.admin.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!admin || !(await comparePassword(password, admin.passwordHash))) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!admin.isActive) {
      throw new AppError('Admin account is disabled', 403);
    }

    const tokens = await issueTokens(admin);

    const updatedAdmin = await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
      select: publicAdminSelect,
    });

    return { admin: updatedAdmin, ...tokens };
  }

  static async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const record = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
      include: { admin: true },
    });

    if (
      !record ||
      record.adminId !== payload.sub ||
      record.revokedAt !== null ||
      record.expiresAt <= new Date()
    ) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    if (!record.admin.isActive) {
      throw new AppError('Admin account is disabled', 403);
    }

    // Rotate: revoke the old token atomically so it can only be used once.
    const revoked = await prisma.refreshToken.updateMany({
      where: { id: record.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    if (revoked.count === 0) {
      throw new AppError('Refresh token has already been used', 401);
    }

    const tokens = await issueTokens(record.admin);
    const { passwordHash: _passwordHash, ...admin } = record.admin;

    return { admin: admin as PublicAdmin, ...tokens };
  }

  /**
   * Revokes the supplied refresh token, or all active refresh tokens for the
   * admin when none is supplied (logout from all sessions).
   */
  static async logout(adminId: string, refreshToken?: string) {
    const result = await prisma.refreshToken.updateMany({
      where: refreshToken
        ? { adminId, tokenHash: hashToken(refreshToken), revokedAt: null }
        : { adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return { revokedSessions: result.count };
  }
}
