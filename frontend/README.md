# CampusFind Frontend

Express.js and EJS web application for CampusFind. It renders the website pages and communicates with the backend REST API from browser-side JavaScript.

## Pages

- `/` — Home page and project overview
- `/login` — Student login
- `/register` — Student registration
- `/browse` — Search and browse lost/found reports, copy owner email, and call provided phone numbers
- `/submit` — Submit a lost or found item
- `/dashboard` — View and manage your own reports
- `/about` — Project purpose and how it works

## Setup on Windows

1. Copy `.env.example` to `.env`.
2. Set the API URL:

```env
PORT=3000
API_BASE_URL=http://localhost:5000/api
```

3. Install and start:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Frontend structure

```text
views/              # EJS page templates and shared partials
public/css/         # Custom styles and dark-mode support
public/js/app.js    # API calls, authentication state, item cards and UI behavior
server.js           # Express page server
```

## Notes

- Tailwind CSS is loaded through its CDN in the page head; an internet connection is required for Tailwind utility styling.
- The login/register/logout navigation state is driven by the `campus-token` value in browser local storage.
- The email copy button uses the Clipboard API with a fallback. Phone numbers use `tel:` links for devices that support calling.
- The frontend does not store database credentials. Configure the API endpoint with `API_BASE_URL`.
