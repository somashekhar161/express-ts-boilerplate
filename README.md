# Express TypeScript Boilerplate

Production-ready Express 5 + TypeScript API boilerplate with a module-based (vertical slice) architecture.

## Features

- **Express 5** with full TypeScript strict mode
- **Module-based structure** — each resource self-contained under `src/modules/`
- **Response envelope** — all responses auto-wrapped in `{ success, data }` or `{ success, error }`
- **Typed error hierarchy** — `AppError` subclasses (`ValidationError`, `NotFoundError`, `ConflictError`, etc.)
- **Zod validation** — co-located schemas, middleware at route level, DTOs derived from schemas
- **Dependency injection** — lazy singleton container, no framework magic
- **Winston logger** — structured JSON logs, daily rotation, console output in dev
- **Request logger** — logs every request/response with `x-request-id` for tracing
- **Swagger UI** — auto-generated from JSDoc at `/docs`
- **Bruno collection** — prefilled requests for every endpoint under `bruno/`

## Project Structure

```
src/
├── common/
│   ├── errors/
│   │   └── AppError.ts          # Error class hierarchy
│   ├── logger/
│   │   └── logger.ts            # Winston logger instance
│   ├── middleware/
│   │   ├── error-handler.ts     # Global error handler (must be last)
│   │   ├── request-logger.ts    # Logs every req/res with requestId
│   │   ├── response-envelope.ts # Auto-wraps 2xx in { success, data }
│   │   └── validate.ts          # Generic Zod validation middleware
│   └── utils/
│       └── response.ts          # successResponse / errorResponse helpers
├── modules/
│   ├── posts/
│   │   ├── posts.controller.ts
│   │   ├── posts.repository.ts
│   │   ├── posts.route.ts
│   │   ├── posts.schemas.ts     # Zod schemas (source of truth for DTOs)
│   │   ├── posts.service.ts
│   │   └── posts.types.ts
│   └── users/
│       ├── users.controller.ts
│       ├── users.repository.ts
│       ├── users.route.ts
│       ├── users.schemas.ts
│       ├── users.service.ts
│       └── users.types.ts
├── store/
│   └── index.ts                 # In-memory Maps — swap for DB client here
├── container.ts                 # DI container (lazy singletons)
├── env.ts                       # Zod-validated env vars, fails fast on bad config
└── index.ts                     # App entry point
```

## Getting Started

```bash
# Install dependencies
npm install

# Copy and configure env
cp .env.example .env

# Start dev server (hot reload)
npm run dev
```

Server runs at `http://localhost:3000`  
Swagger UI at `http://localhost:3000/docs`

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `PORT` | `3000` | HTTP port |
| `APP_VERSION` | `1.0.0` | Included in log metadata |
| `LOG_LEVEL` | `http` | Winston log level |

Invalid variables cause a clear startup error and immediate exit.

## API

All responses follow this envelope:

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "message": "...", "code": "...", "details": [...] } }
```

### Users

| Method | Path | Description |
|---|---|---|
| `GET` | `/users` | List all users |
| `POST` | `/users` | Create a user |
| `GET` | `/users/:id` | Get user by ID |
| `PATCH` | `/users/:id` | Update a user |
| `DELETE` | `/users/:id` | Delete a user |

### Posts

| Method | Path | Description |
|---|---|---|
| `GET` | `/posts` | List all posts (optional `?authorId=`) |
| `POST` | `/posts` | Create a post |
| `GET` | `/posts/:id` | Get post by ID |
| `PATCH` | `/posts/:id` | Update a post |
| `DELETE` | `/posts/:id` | Delete a post |

## Adding a New Module

1. Create `src/modules/<name>/` with these files:
   - `<name>.types.ts` — entity interface + DTOs inferred from schemas
   - `<name>.schemas.ts` — Zod schemas for create/update
   - `<name>.repository.ts` — CRUD against the store
   - `<name>.service.ts` — business logic, throws typed errors
   - `<name>.controller.ts` — calls service, passes errors to `next()`
   - `<name>.route.ts` — wires `validate()` + controller, add `@openapi` JSDoc
2. Register the repository, service, and controller in `src/container.ts`
3. Mount the router in `src/index.ts`

## Logging

Logs are written to `logs/` (gitignored):

| File | Contents |
|---|---|
| `combined-YYYY-MM-DD.log` | All levels, 14-day retention |
| `error-YYYY-MM-DD.log` | Errors only, 30-day retention |

In development, logs also print to the console with color.  
Each request gets a `x-request-id` UUID — use it to correlate the incoming request log with the outgoing response log and any error logs.

## Swapping the In-Memory Store for a Database

Replace `src/store/index.ts` with your DB client (Prisma, Drizzle, pg, etc.) and update the repository files. No other files need to change.

## Scripts

```bash
npm run dev    # ts-node with nodemon (hot reload)
npm run build  # compile to dist/
npm start      # run compiled dist/index.js
```
