# CampusFind Backend

Express.js REST API for the Smart Campus Lost & Found Portal. The API is written in JavaScript and uses Prisma ORM with PostgreSQL.

## Responsibilities

- Register and authenticate student accounts.
- Hash passwords with bcryptjs and issue JWT access tokens.
- Create, read, update, and delete item reports.
- Return owner contact details (name, email, and phone) for item listings.
- Search, filter, and paginate reports.
- Generate explainable similarity-based lost/found suggestions.
- Apply request validation, authentication middleware, centralized error handling, security headers, and rate limiting.

## Architecture

```text
src/
├── config/       # Environment and Prisma client configuration
├── controllers/  # HTTP request/response handlers
├── middlewares/  # Authentication, validation and error handling
├── routes/       # REST endpoint definitions
├── services/     # Business logic and Prisma operations
├── utils/        # Shared errors and token helpers
├── validators/   # Request validation rules
├── app.js        # Express application configuration
└── server.js     # Application entry point
prisma/
└── schema.prisma # PostgreSQL data model
```

## Windows setup

1. Install Node.js LTS and PostgreSQL.
2. Create a database named `campus_lost_found`.
3. Copy `.env.example` to `.env`.
4. Set `DATABASE_URL` to your local PostgreSQL connection string and set a long random `JWT_SECRET`.
5. Run:

```powershell
npm install
npx prisma generate
npx prisma db push
npm run dev
```

The API defaults to `http://localhost:5000`. Health check: `GET /api/health`.

## Environment variables

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `DATABASE_URL` | PostgreSQL connection URL |
| `JWT_SECRET` | Private signing secret; keep confidential |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `FRONTEND_URL` | Allowed frontend origin, where configured |

## API reference

| Method | Route | Authentication |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Required |
| GET | `/api/items` | Public |
| GET | `/api/items/:id` | Public |
| POST | `/api/items` | Required |
| PATCH | `/api/items/:id` | Required; owner only |
| DELETE | `/api/items/:id` | Required; owner only |
| GET | `/api/items/:id/matches` | Required |
| GET | `/api/items/user/mine` | Required |

Pass the token as `Authorization: Bearer <token>` for protected routes.

## Data model

- `User`: name, unique email, password hash, optional phone, creation date.
- `Item`: title, description, category, location, date, optional image/contact information, status, and owner relationship.

Prisma schema changes should be followed by `npx prisma db push` during this prototype workflow. For production systems, use reviewed Prisma migrations instead.

## Matching approach

The matching service scores category agreement, shared description/title keywords, and location similarity. It is a transparent rule-based prototype for demonstrating matching logic; it is not a trained AI model.

## Security

Never commit `.env`. Use a unique production JWT secret and a managed PostgreSQL database in deployment. Public item results include the report owner's email and phone when provided, so use appropriate demo data during assessment.
