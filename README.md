# Temple Backend (MVP)

Minimal Node + Express + TypeScript + Prisma backend for the Temple app. it is testing it

## Setup

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run db:migrate
npm run db:seed             # creates the admin from ADMIN_* env vars
npm run dev
```

Server runs at `http://localhost:8000`. Swagger UI: `http://localhost:8000/api-docs/`.

## Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/` | — | Root — service is running |
| GET | `/health` | — | Health check |
| GET | `/api-docs` | — | Swagger UI |
| POST | `/api/admin/auth/login` | — | Admin login, returns access + refresh tokens |
| POST | `/api/admin/auth/refresh` | — | Rotate refresh token, returns new token pair |
| POST | `/api/admin/auth/logout` | Bearer | Revoke refresh token (or all sessions if omitted) |
| GET | `/api/admin/auth/me` | Bearer | Current admin profile |
| POST | `/api/admins` | SUPER_ADMIN | Create admin |
| GET | `/api/admins` | SUPER_ADMIN | List admins |
| GET | `/api/admins/:id` | SUPER_ADMIN | View admin details |
| PUT | `/api/admins/:id` | SUPER_ADMIN | Update admin (name/email) |
| DELETE | `/api/admins/:id` | SUPER_ADMIN | Delete admin (not self) |
| PATCH | `/api/admins/:id/role` | SUPER_ADMIN | Assign admin role |
| PATCH | `/api/admins/:id/status` | SUPER_ADMIN | Activate/deactivate admin |
| PATCH | `/api/admins/:id/permissions` | SUPER_ADMIN | Replace admin permissions (validated against seeded list) |
| GET | `/api/admin/permissions` | Bearer | List available permissions |
| POST | `/api/temples` | SUPER_ADMIN | Create temple |
| GET | `/api/temples` | Bearer | List temples (SUPER_ADMIN: all; others: assigned) |
| GET | `/api/temples/:id` | Bearer | View temple details (global for SUPER_ADMIN) |
| PUT | `/api/temples/:id` | Bearer | Update temple (SUPER_ADMIN or assigned admin) |
| DELETE | `/api/temples/:id` | SUPER_ADMIN | Delete temple |
| PATCH | `/api/temples/:id/status` | SUPER_ADMIN | Activate/deactivate temple |
| POST | `/api/temples/:id/admins` | SUPER_ADMIN | Assign admin to temple |
| DELETE | `/api/temples/:id/admins/:adminId` | SUPER_ADMIN | Remove admin from temple |

## Admin authentication

- Passwords hashed with bcrypt (12 rounds).
- Access token: JWT signed with `JWT_ACCESS_SECRET` (default 15m), sent as `Authorization: Bearer <token>`.
- Refresh token: JWT signed with `JWT_REFRESH_SECRET` (default 7d), stored hashed in `RefreshToken`.
- Refresh tokens are rotated on use and revoked on logout (single session or all sessions).
- Roles: `SUPER_ADMIN`, `ADMIN`, `STAFF` (`AdminRole` enum).

Seed admin credentials come from `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `.env`. Change the dev password.

### RBAC usage

```ts
import { authenticate, authorize } from './middlewares/auth.middleware.js';

router.get('/admins', authenticate, authorize('SUPER_ADMIN'), handler);
router.post('/poojas', authenticate, authorize('SUPER_ADMIN', 'ADMIN'), handler);
```

`authenticate` attaches the admin (without `passwordHash`) to `req.admin`.
`requirePermission('poojas:manage')` checks `req.admin.permissions` (SUPER_ADMIN bypasses).
Admin management endpoints (`/api/admins/*`) are restricted to `SUPER_ADMIN`.

## Structure

```
prisma/
  schema.prisma        # Admin, RefreshToken models + AdminRole enum
  seed.ts              # Seeds SUPER_ADMIN admin from env
  migrations/
prisma.config.ts
src/
  app.ts               # Express app, root/health, Swagger, API router, error handler
  server.ts            # Startup, graceful shutdown, Prisma disconnect
  config/
    env.ts             # Env loading/checks
    db.config.ts       # Prisma client (pg adapter)
    swagger.config.ts  # OpenAPI spec for Swagger UI
  routes/
    index.routes.ts
    adminAuth.routes.ts
  controllers/
    adminAuth.controller.ts
  services/
    adminAuth.service.ts
  middlewares/
    auth.middleware.ts       # authenticate + authorize (RBAC)
    globalErrorHandler.ts
  utils/
    AppError.util.ts
    password.util.ts         # bcrypt hash/compare
    token.util.ts            # JWT sign/verify, refresh token hashing
  types/
    express/index.d.ts       # req.admin typing
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start dev server with tsx watch |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled build |
| `npm run type-check` | TypeScript check only |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed admin from env |
| `npm run db:studio` | Open Prisma Studio |
