# Smart Campus Lost & Found — Backend

Node.js + Express REST API, Prisma ORM and PostgreSQL.

## Setup on Windows 10

1. Install Node.js LTS and confirm `node -v` and `npm -v` in PowerShell.
2. Open this `backend` folder in VS Code.
3. Copy `.env.example` to a new file named `.env`.
4. In pgAdmin, create a database named `campus_lost_found`.
5. Edit `DATABASE_URL` in `.env` with your PostgreSQL username/password. Example:
   `postgresql://postgres:YOUR_PASSWORD@localhost:5432/campus_lost_found?schema=public`
6. Set a long random `JWT_SECRET`.
7. In the backend terminal run:
   ```powershell
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```
8. Open `http://localhost:5000/api/health`. You should see a success message.

## Main API routes

- `POST /api/auth/register` — create account
- `POST /api/auth/login` — login, returns JWT
- `GET /api/auth/me` — current user (Bearer token)
- `GET /api/items` — browse, search and paginate (`?search=phone&page=1&limit=9`)
- `GET /api/items/:id` — item details
- `POST /api/items` — create item (Bearer token)
- `PATCH /api/items/:id` — edit own item
- `DELETE /api/items/:id` — delete own item
- `GET /api/items/:id/matches` — matching suggestions (Bearer token)
- `GET /api/items/user/mine` — current user's posts (Bearer token)

## How matching works

The matching service compares item category, shared title/description keywords, and location. It returns a percentage-like score and a short explanation. This is an explainable AI-style prototype, not a trained machine-learning model or external AI API.

## Security and course concepts

Passwords are hashed with bcrypt; protected routes use JWT; request data is validated; Helmet adds security headers; rate limiting helps slow repeated requests; controllers call service functions; Prisma parameterizes database operations; centralized error handling is used.

Do not commit `.env`. It contains private database credentials and the JWT secret.
