# Finance Data Processing and Access Control Dashboard — API

A clean, production-style Node.js/Express backend for managing financial records with role-based access control (RBAC), JWT authentication, and aggregated dashboard insights.

---

## Tech Stack

| Layer        | Technology            |
|--------------|-----------------------|
| Runtime      | Node.js               |
| Framework    | Express.js            |
| Database     | SQLite (via Prisma)   |
| ORM          | Prisma                |
| Auth         | JWT (jsonwebtoken)    |
| Password     | bcryptjs              |
| Validation   | Joi                   |
| API Docs     | Swagger (OpenAPI 3.0) |

---

## Project Structure

```
finance-dashboard/
├── prisma/
│   ├── schema.prisma       # DB schema (User, Record)
│   └── seed.js             # Seed admin/analyst/viewer users + sample records
│
├── src/
│   ├── config/
│   │   ├── database.js     # Prisma singleton client
│   │   ├── env.js          # Centralised env config (fail-fast validation)
│   │   └── swagger.js      # OpenAPI spec generation
│   │
│   ├── controllers/        # Request/response handling (thin layer)
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── recordController.js
│   │   └── dashboardController.js
│   │
│   ├── services/           # All business logic lives here
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── recordService.js
│   │   └── dashboardService.js
│   │
│   ├── middleware/
│   │   ├── authenticate.js # Verifies JWT, attaches req.user
│   │   ├── authorize.js    # RBAC: authorizeRoles(...roles)
│   │   ├── validate.js     # Joi schema validation factory
│   │   └── errorHandler.js # Centralised error handler + AppError class
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── recordRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── index.js        # Route aggregator
│   │
│   ├── utils/
│   │   ├── jwt.js          # signToken / verifyToken
│   │   ├── hash.js         # hashPassword / comparePassword
│   │   ├── response.js     # Standardised JSON response helpers
│   │   └── pagination.js   # parsePagination / buildMeta
│   │
│   ├── validators/
│   │   ├── userValidator.js
│   │   └── recordValidator.js
│   │
│   └── app.js              # Express app setup (middleware + routes)
│
├── server.js               # Entry point — connects DB, starts server
├── .env                    # Environment variables (never commit)
├── .env.example            # Template for environment variables
└── package.json
```

---

## Database Schema

### `users` table

| Field       | Type     | Notes                        |
|-------------|----------|------------------------------|
| `id`        | UUID     | Primary key                  |
| `name`      | String   |                              |
| `email`     | String   | Unique                       |
| `password`  | String   | bcrypt hash                  |
| `role`      | String   | VIEWER / ANALYST / ADMIN     |
| `status`    | String   | ACTIVE / INACTIVE            |
| `createdAt` | DateTime |                              |
| `updatedAt` | DateTime |                              |

### `records` table

| Field       | Type     | Notes                        |
|-------------|----------|------------------------------|
| `id`        | UUID     | Primary key                  |
| `amount`    | Float    | Positive decimal             |
| `type`      | String   | INCOME / EXPENSE             |
| `category`  | String   | e.g. Salary, Rent, Utilities |
| `date`      | DateTime | Transaction date             |
| `notes`     | String?  | Optional                     |
| `isDeleted` | Boolean  | Soft-delete flag             |
| `createdAt` | DateTime |                              |
| `updatedAt` | DateTime |                              |

---

## Setup

### Prerequisites
- Node.js >= 18
- npm >= 9

### Steps

```bash
# 1. Clone / enter the project directory
cd finance-dashboard

# 2. Install dependencies
npm install

# 3. Copy and configure environment variables
copy .env.example .env
# Edit .env if needed (defaults work out of the box for SQLite)

# 4. Run database migration (creates dev.db)
npm run db:migrate

# 5. Seed initial users and sample records
npm run db:seed

# 6. Start the server
npm run dev        # development (nodemon)
npm start          # production
```

Server: **http://localhost:3000**  
Swagger UI: **http://localhost:3000/api-docs**

---

## Access Control (RBAC)

| Role        | GET records | GET dashboard | POST/PUT/DELETE records | Manage users |
|-------------|:-----------:|:-------------:|:-----------------------:|:------------:|
| **VIEWER**  | ✓           | ✗             | ✗                       | ✗            |
| **ANALYST** | ✓           | ✓             | ✗                       | ✗            |
| **ADMIN**   | ✓           | ✓             | ✓                       | ✓            |

---

## API Reference

All endpoints are prefixed with `/api`.

### Auth

| Method | Endpoint      | Auth | Description              |
|--------|---------------|------|--------------------------|
| POST   | /auth/login   | —    | Login, receive JWT token |
| GET    | /auth/me      | JWT  | Current user info        |

### Users *(Admin only)*

| Method | Endpoint       | Description               |
|--------|----------------|---------------------------|
| POST   | /users         | Create user               |
| GET    | /users         | List users (paginated)    |
| GET    | /users/:id     | Get user by ID            |
| PATCH  | /users/:id     | Update role / status      |
| DELETE | /users/:id     | Delete user               |

### Financial Records

| Method | Endpoint        | Role          | Description                        |
|--------|-----------------|---------------|------------------------------------|
| POST   | /records        | Admin         | Create a record                    |
| GET    | /records        | All           | List records (filters + pagination)|
| GET    | /records/:id    | All           | Get a single record                |
| PUT    | /records/:id    | Admin         | Update a record                    |
| DELETE | /records/:id    | Admin         | Soft-delete a record               |

**GET /records query parameters:**

| Param       | Type   | Example        | Description               |
|-------------|--------|----------------|---------------------------|
| `type`      | string | INCOME/EXPENSE | Filter by type            |
| `category`  | string | Salary         | Partial match             |
| `dateFrom`  | date   | 2024-01-01     | Filter from date          |
| `dateTo`    | date   | 2024-03-31     | Filter to date            |
| `page`      | int    | 1              | Page number (default: 1)  |
| `limit`     | int    | 10             | Per page (default: 10)    |
| `sortBy`    | string | amount         | date/amount/createdAt     |
| `sortOrder` | string | asc            | asc/desc (default: desc)  |

### Dashboard *(Analyst + Admin)*

| Method | Endpoint               | Description                            |
|--------|------------------------|----------------------------------------|
| GET    | /dashboard/summary     | Total income, expenses, net balance    |
| GET    | /dashboard/category    | Category-wise income/expense totals    |
| GET    | /dashboard/trends      | Monthly aggregation (YYYY-MM buckets)  |
| GET    | /dashboard/recent      | Last 5 transactions                    |

---

## Sample API Requests (cURL)

### 1. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.com","password":"admin123"}'
```

### 2. Create a record (Admin)

```bash
TOKEN="<your_jwt_token>"

curl -X POST http://localhost:3000/api/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 3500,
    "type": "INCOME",
    "category": "Consulting",
    "date": "2024-05-10",
    "notes": "May consulting fee"
  }'
```

### 3. List records with filters

```bash
curl "http://localhost:3000/api/records?type=EXPENSE&category=Rent&page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Dashboard summary

```bash
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Monthly trends

```bash
curl http://localhost:3000/api/dashboard/trends \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Create user (Admin only)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@finance.com",
    "password": "secure123",
    "role": "ANALYST"
  }'
```

---

## Seed Credentials

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@finance.com       | admin123    |
| Analyst | analyst@finance.com     | analyst123  |
| Viewer  | viewer@finance.com      | viewer123   |

---

## Error Response Shape

All errors follow a consistent structure:

```json
{
  "success": false,
  "message": "Descriptive error message here."
}
```

| Status | Meaning                  |
|--------|--------------------------|
| 200    | OK                       |
| 201    | Created                  |
| 400    | Validation / Bad Request |
| 401    | Unauthenticated          |
| 403    | Forbidden (RBAC)         |
| 404    | Not Found                |
| 409    | Conflict (duplicate)     |
| 500    | Internal Server Error    |

---

## Assumptions

1. **SQLite** is used for simplicity. The Prisma schema can be swapped to PostgreSQL by changing only the `datasource` block in `schema.prisma` and the `DATABASE_URL` env variable.
2. **Soft deletes** are implemented on records (`isDeleted` flag). Deleted records are excluded from all listings and dashboard aggregations.
3. **Password changes** are not implemented (out of scope for this design). A `PATCH /auth/password` endpoint can be added following the same service/controller pattern.
4. **Rate limiting** is not included — recommended to add `express-rate-limit` before deploying to production.
5. **JWT tokens** are stateless — there is no token blacklist/revoke mechanism. For production use, consider a refresh token strategy.
6. Admins **cannot delete or deactivate themselves** to prevent accidental lockout.

---

## npm Scripts

| Script           | Description                              |
|------------------|------------------------------------------|
| `npm start`      | Start production server                  |
| `npm run dev`    | Start with nodemon (hot reload)          |
| `npm run db:migrate` | Run Prisma migrations              |
| `npm run db:generate` | Regenerate Prisma Client          |
| `npm run db:seed`| Seed initial users and records           |
| `npm run db:reset`| Reset DB and re-seed                    |
| `npm run db:studio`| Open Prisma Studio (visual DB editor) |
