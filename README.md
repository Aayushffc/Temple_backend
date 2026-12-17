# Temple Backend (MVP)

Node + Express + TypeScript + Prisma backend for the Temple app. No API endpoints or database models yet — only the root route and health check.

## Setup

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
```

Server runs at `http://localhost:8000`.

## Routes

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Root — service is running |
| GET | `/health` | Health check |
| GET | `/api-docs` | Swagger UI |

## Structure

```
prisma/
  schema.prisma        # Prisma schema (models to be added later)
prisma.config.ts
src/
  app.ts               # Express app + root and health routes
  server.ts            # Startup, graceful shutdown, Prisma disconnect
  config/
    env.ts             # Env loading/checks
    db.config.ts       # Prisma client (pg adapter)
    swagger.config.ts  # OpenAPI spec for Swagger UI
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
| `npm run db:studio` | Open Prisma Studio |
