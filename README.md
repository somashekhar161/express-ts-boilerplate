# Express TypeScript Boilerplate

Production-ready Express 5 + TypeScript API boilerplate with a module-based (vertical slice) architecture.

## Features

- **Express 5** with full TypeScript strict mode
- **Module-based structure** — each resource self-contained under `src/modules/`
- **Response envelope** — all responses auto-wrapped in `{ success, data }` or `{ success, error }`
- **Typed error hierarchy** — `AppError` subclasses (`ValidationError`, `NotFoundError`, `ConflictError`, etc.)
- **Zod validation** — co-located schemas, middleware at route level, DTOs derived from schemas
- **Dependency injection** — lazy singleton container, no framework magic
- **JWT authentication** — Bearer token, verified per-route via `authenticate` middleware
- **Role-based access control** — `authorize('admin' | 'user')` middleware, composable with `authenticate`
- **Winston logger** — structured JSON logs, daily rotation, console output in dev
- **Request logger** — logs every request/response with `x-request-id` for tracing
- **Swagger UI** — auto-generated from JSDoc at `/docs`, includes `bearerAuth` scheme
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
│   │   ├── authenticate.ts      # Verifies JWT, sets req.user
│   │   ├── authorize.ts         # Role guard — authorize('admin') | authorize('admin','user')
│   │   ├── error-handler.ts     # Global error handler (must be last)
│   │   ├── request-logger.ts    # Logs every req/res with requestId
│   │   ├── response-envelope.ts # Auto-wraps 2xx in { success, data }
│   │   └── validate.ts          # Generic Zod validation middleware
│   ├── types/
│   │   └── express.d.ts         # Augments Express Request with req.user (AuthPayload)
│   └── utils/
│       └── response.ts          # successResponse / errorResponse helpers
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.route.ts        # POST /auth/register, POST /auth/login, GET /auth/me
│   │   ├── auth.schemas.ts      # Zod schemas for login
│   │   └── auth.service.ts      # bcrypt compare, jwt.sign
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
├── app.ts                       # Express app: middleware, router mounting, error handler
├── container.ts                 # DI container (lazy singletons)
├── env.ts                       # Zod-validated env vars, fails fast on bad config
└── index.ts                     # Server entry point: listen + graceful shutdown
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

| Variable         | Default                             | Description                                       |
| ---------------- | ----------------------------------- | ------------------------------------------------- |
| `NODE_ENV`       | `development`                       | `development` \| `test` \| `production`           |
| `PORT`           | `3000`                              | HTTP port                                         |
| `APP_VERSION`    | `1.0.0`                             | Included in log metadata                          |
| `LOG_LEVEL`      | `http`                              | Winston log level                                 |
| `JWT_SECRET`     | `dev-secret-change-in-production!!` | **Must be overridden in production**              |
| `JWT_EXPIRES_IN` | `7d`                                | JWT expiry (any value accepted by `jsonwebtoken`) |

Invalid variables cause a clear startup error and immediate exit.

## API

All responses follow this envelope:

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "message": "...", "code": "...", "details": [...] } }
```

### Auth

| Method | Path             | Auth   | Description                               |
| ------ | ---------------- | ------ | ----------------------------------------- |
| `POST` | `/auth/register` | public | Create account, returns `{ token, user }` |
| `POST` | `/auth/login`    | public | Login, returns `{ token, user }`          |
| `GET`  | `/auth/me`       | Bearer | Current user from token                   |

### Users

| Method   | Path         | Auth           | Description                 |
| -------- | ------------ | -------------- | --------------------------- |
| `GET`    | `/users`     | Bearer         | List all users              |
| `POST`   | `/users`     | Bearer + admin | Create a user (admin panel) |
| `GET`    | `/users/:id` | Bearer         | Get user by ID              |
| `PATCH`  | `/users/:id` | Bearer         | Update a user               |
| `DELETE` | `/users/:id` | Bearer + admin | Delete a user               |

### Posts

| Method   | Path         | Auth           | Description                            |
| -------- | ------------ | -------------- | -------------------------------------- |
| `GET`    | `/posts`     | public         | List all posts (optional `?authorId=`) |
| `POST`   | `/posts`     | Bearer         | Create a post                          |
| `GET`    | `/posts/:id` | public         | Get post by ID                         |
| `PATCH`  | `/posts/:id` | Bearer         | Update a post                          |
| `DELETE` | `/posts/:id` | Bearer + admin | Delete a post                          |

## Authentication & RBAC

### How it works

**`authenticate` middleware** ([src/common/middleware/authenticate.ts](src/common/middleware/authenticate.ts)):

1. Reads the `Authorization: Bearer <token>` header.
2. Verifies the JWT against `JWT_SECRET`.
3. Attaches the decoded payload to `req.user` as `{ id, email, role }`.
4. Throws `UnauthorizedError` (401) if the header is missing, malformed, or the token is invalid/expired.

**`authorize` middleware** ([src/common/middleware/authorize.ts](src/common/middleware/authorize.ts)):

- Accepts one or more roles: `authorize('admin')` or `authorize('admin', 'user')`.
- Must be used **after** `authenticate` (it reads `req.user`).
- Throws `ForbiddenError` (403) if the user's role isn't in the allowed list.

### Usage example

```typescript
// Public — no middleware
router.get('/', ctrl.getAll);

// Any logged-in user
router.post('/', authenticate, validate(createPostSchema), ctrl.create);

// Admin only
router.delete('/:id', authenticate, authorize('admin'), ctrl.delete);
```

### Quick-start flow

```bash
# 1. Register
curl -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret123","role":"admin"}'

# Response: { "success": true, "data": { "token": "<jwt>", "user": { ... } } }

# 2. Use the token
curl http://localhost:3000/auth/me \
  -H 'Authorization: Bearer <jwt>'

# 3. Admin-only delete
curl -X DELETE http://localhost:3000/posts/<id> \
  -H 'Authorization: Bearer <jwt>'
```

## The Container (`src/container.ts`)

The container is a hand-rolled **dependency injection (DI)** registry. It owns every singleton in the app and wires the dependency graph manually — no framework magic.

### Why a container?

Without it, routes would call `new UserService(new UserRepository())` directly. That creates a new instance on every request and scatters dependency wiring across many files. The container fixes both:

- **Single instances** — each class is constructed once and reused.
- **One place to wire** — adding a new dependency means one change in `container.ts`, not every caller.

### How lazy singletons work

```typescript
class Container {
  private _repositories: { user: UserRepository; ... } | null = null;

  private get repositories() {
    if (!this._repositories) {
      // Constructed once on first access, reused forever
      this._repositories = { user: new UserRepository(), ... };
    }
    return this._repositories;
  }
}
```

Accessing `this.repositories` the first time builds it; every subsequent access returns the cached value. The `services` getter does the same, passing `this.repositories.user` into `new UserService(...)` — so the service always gets the same repository instance.

### Dependency graph

```
Container
├── repositories
│   ├── UserRepository   ← reads/writes users store
│   └── PostRepository   ← reads/writes posts store
├── services
│   ├── UserService(userRepo)
│   ├── PostService(postRepo, userRepo)
│   └── AuthService(userRepo, userService)  ← login + register
└── controllers / auth
    ├── UserController(userService)
    ├── PostController(postService)
    └── AuthController(authService)
```

### Extending the container

When you add a new module:

1. Create `FooRepository`, `FooService`, `FooController` in `src/modules/foo/`.
2. Add `foo: new FooRepository()` inside the `repositories` getter.
3. Add `foo: new FooService(this.repositories.foo)` inside the `services` getter.
4. Add `foo: new FooController(this.services.foo)` inside the `controllers` getter.
5. Expose via `getControllers()` and use in `foo.route.ts`.

## Adding a New Module

1. Create `src/modules/<name>/` with these files:
   - `<name>.types.ts` — entity interface + DTOs inferred from schemas
   - `<name>.schemas.ts` — Zod schemas for create/update
   - `<name>.repository.ts` — CRUD against the store
   - `<name>.service.ts` — business logic, throws typed errors
   - `<name>.controller.ts` — calls service, passes errors to `next()`
   - `<name>.route.ts` — wires `validate()` + `authenticate` + `authorize()` + controller, add `@openapi` JSDoc
2. Register in `src/container.ts`
3. Mount the router in `src/app.ts`

## Logging

Logs are written to `logs/` (gitignored):

| File                      | Contents                      |
| ------------------------- | ----------------------------- |
| `combined-YYYY-MM-DD.log` | All levels, 14-day retention  |
| `error-YYYY-MM-DD.log`    | Errors only, 30-day retention |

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
