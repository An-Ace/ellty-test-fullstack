# Number Discussions

A small full-stack application where users post starting numbers and others reply with arithmetic operations (`+`, `-`, `*`, `/`), forming a tree of "discussions" — like comment threads on a social network, but made of numbers.

## Stack

- **Backend**: Node.js + TypeScript + Express + `pg` + JWT
- **Frontend**: React + TypeScript (Create React App)
- **Storage**: PostgreSQL 16 (Dockerized, data on a named volume)
- **Tests**: Jest + supertest, with `pg-mem` for in-memory Postgres so `npm test` does not need a running database
- **Orchestration**: Docker Compose (db + backend + frontend)

## Quick start (Docker)

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

## Local development

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev          # ts-node-dev with hot reload
npm test             # jest with coverage
```

### Frontend

```bash
cd frontend
npm install
npm start            # http://localhost:3000, proxied to backend on :4000
npm test             # react-scripts test
npm run test:coverage
```

## Architecture

### Data model

Two tables in PostgreSQL:

- `users (id SERIAL, username UNIQUE, password_hash, created_at)`
- `nodes (id SERIAL, parent_id, user_id, operation, operand, value, created_at)` with a CHECK constraint enforcing that starting nodes have `parent_id IS NULL AND operation IS NULL`, and reply nodes have both set.

A node with `parent_id IS NULL` is a starting number; otherwise it's an operation. The `value` is computed at write time (`parent.value <op> operand`) and stored, so the tree can be rendered without recomputing.

### API protocol (REST + JSON, JWT)

| Method | Path                            | Auth | Body                                | Response                  |
| ------ | ------------------------------- | ---- | ----------------------------------- | ------------------------- |
| POST   | `/api/auth/register`            | no   | `{username, password}`              | `{user, token}`           |
| POST   | `/api/auth/login`               | no   | `{username, password}`              | `{user, token}`           |
| GET    | `/api/auth/me`                  | yes  | —                                   | `{user}`                  |
| GET    | `/api/posts`                    | no   | —                                   | `{nodes: NumberNode[]}`   |
| POST   | `/api/posts`                    | yes  | `{operand: number}`                 | `{id}`                    |
| POST   | `/api/posts/:id/operations`     | yes  | `{operation: '+'|'-'|'*'|'/', operand}` | `{id, value}`         |

The list endpoint returns all nodes flat. The frontend builds the forest from `parentId` references — this keeps the API trivially cacheable and makes pagination/streaming easy to add later.

### Frontend components

- `AuthContext` — token persisted in `localStorage`, `me` call on mount
- `AuthPanel` — login / register tabs
- `StartingNumberForm` — top-level "post a starting number"
- `Tree` / `NumberNodeView` — recursive tree render
- `OperationForm` — inline reply with operation + operand

## Business scenarios coverage

| Scenario                                                                                  | Implemented |
| ----------------------------------------------------------------------------------------- | :---------: |
| 1. Unregistered user sees the tree of all posts                                           |     yes     |
| 2. Unregistered user can create an account                                                |     yes     |
| 3. Unregistered user can authenticate (login)                                             |     yes     |
| 4. Registered user can publish a starting number                                          |     yes     |
| 5. Registered user can add an operation on any node (chooses op type and right argument)  |     yes     |
| 6. Registered user can reply to any other calculation                                     |     yes     |

## Tests

- **Backend** (`cd backend && npm test`) — 15 tests, ~91 % statement coverage. Covers auth (register/login/me), node creation, computed values, division-by-zero, missing parent, invalid operation.
- **Frontend** (`cd frontend && npm test`) — `buildForest` unit tests + `OperationForm` component tests (validation, submission, cancel).

## Notes / decisions

- Postgres is used in containers; `pg-mem` is used in tests so the suite stays fast and offline (no native compile, no real DB).
- Backend waits for the database on boot (up to 30 s) so the order of `docker compose up` does not matter.
- Result of every operation is stored on the row, not recomputed on read — recompute would require a recursive CTE walk on every render.
- Division by zero is rejected both client-side and server-side; non-finite results are also rejected.
- Tree is rendered as a single recursive component; nested children get a 2-px left border for visual depth.
- Frontend uses CRA's `proxy` for local dev so `/api/*` calls go to the backend without CORS gymnastics.
- In Docker the frontend bakes `REACT_APP_API_URL=http://localhost:4000` into the build, and the backend has CORS enabled for that origin.
