[CampusFind-README.md](https://github.com/user-attachments/files/36892308/CampusFind-README.md)
# CampusFind — Smart Campus Lost & Found Portal

> A simple, searchable campus lost-and-found platform with smart item suggestions.

CampusFind helps university students report missing belongings, publish found-item notices, browse campus reports, and contact the person who submitted a listing. Its matching feature compares report categories, description keywords, and locations to suggest possible lost/found pairs.

## Project highlights

- Student registration and login with password hashing and JWT authentication.
- Create and manage lost/found item reports.
- Browse, search, filter, and paginate reports.
- Contact information on listings, including copyable email addresses and clickable phone numbers when provided.
- Personal dashboard for a user's reports.
- Explainable similarity-based item matching (a prototype, not a trained machine-learning model).
- Responsive light/dark interface and an About page.

## Technology

| Layer | Tools |
|---|---|
| Runtime / web server | Node.js, Express.js |
| Frontend rendering | EJS, HTML, JavaScript |
| Styling | Tailwind CSS, custom CSS |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |

## Repository layout

```text
Smart-Campus-Lost-Found/
├── backend/       # Express REST API, Prisma schema and PostgreSQL access
├── frontend/      # Express + EJS website and browser JavaScript
└── README.md
```

## Run locally on Windows 10

### Requirements

- Node.js LTS and npm
- PostgreSQL (pgAdmin is optional)
- Git (optional, for version control)

### 1. Create the database

Create a PostgreSQL database named `campus_lost_found`.

### 2. Configure the backend

Open a terminal in `backend` and copy `.env.example` to `.env`. Set your PostgreSQL connection string and a private JWT secret:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/campus_lost_found?schema=public"
JWT_SECRET="use-a-long-random-secret"
JWT_EXPIRES_IN=7d
```

Install dependencies and prepare the database:

```powershell
npm install
npx prisma generate
npx prisma db push
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 3. Configure and run the frontend

Open a second terminal in `frontend`, copy `.env.example` to `.env`, and set:

```env
PORT=3000
API_BASE_URL=http://localhost:5000/api
```

Then run:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the authenticated user |
| GET | `/api/items` | Browse/search/paginate reports |
| GET | `/api/items/:id` | View one report |
| POST | `/api/items` | Create a report (authenticated) |
| PATCH | `/api/items/:id` | Update your report (authenticated) |
| DELETE | `/api/items/:id` | Delete your report (authenticated) |
| GET | `/api/items/:id/matches` | Get suggested matches |
| GET | `/api/items/user/mine` | Get your reports (authenticated) |

Protected endpoints require `Authorization: Bearer <token>`.

## Smart matching explanation

The matching service evaluates the category, overlapping meaningful words in the title/description, and location similarity. It returns a match score and suggestions. Describe this in a presentation as an **AI-style, rule-based similarity prototype**; it does not call an external AI service or use a trained model.

## Security and privacy notes

- Passwords are stored as bcrypt hashes, never as plain text.
- JWT protects routes that require a signed-in user.
- Keep `.env` files private; never commit database passwords or JWT secrets.
- Contact email and phone are displayed on public item cards when the account owner has provided them. Use test/demo contact details for a classroom demonstration.
- Arrange item handovers in a safe, public campus location.

## Before publishing

1. Confirm `.env` is ignored by Git in both applications.
2. Use a hosted PostgreSQL database and production secrets for deployment.
3. Set the frontend's `API_BASE_URL` to the deployed backend API URL.
4. Configure the backend's allowed frontend origin according to the deployed frontend URL.
5. Run through registration, login/logout, report creation, browsing, contact copying, dashboard, and matching.

## Academic project note

CampusFind is a Web Engineering learning project demonstrating client/server architecture, RESTful routes, CRUD operations, relational database access with Prisma, authentication, validation, middleware, asynchronous JavaScript, search, pagination, and deployment preparation.
