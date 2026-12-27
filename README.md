# CampusFind

### Smart Campus Lost & Found Portal with AI-Style Item Matching

CampusFind is a web-based lost-and-found platform designed for a
university campus. It gives students a central place to publish
lost-item and found-item reports, browse existing reports, and discover
potentially related items through a similarity-based matching feature.

The project was developed by **Mohammad Elyas Azam**, a student at **Kardan
University**, as a **Web Engineering** project. It demonstrates a
full-stack web application built with JavaScript, Node.js, Express, EJS,
PostgreSQL, and Prisma.

> **Project note:** The smart-matching feature is an explainable,
> rule-based similarity prototype. It uses report information such as
> category, title, description, and location to calculate suggestions.
> It does not currently use a trained machine-learning model or an
> external AI API.

------------------------------------------------------------------------

## Table of Contents

-   [Overview](#overview)
-   [Features](#features)
-   [Technology Stack](#technology-stack)
-   [Application Architecture](#application-architecture)
-   [Project Structure](#project-structure)
-   [Requirements](#requirements)
-   [Getting Started](#getting-started)
-   [Environment Configuration](#environment-configuration)
-   [Database Setup](#database-setup)
-   [Running the Application](#running-the-application)
-   [How to Use CampusFind](#how-to-use-campusfind)
-   [Smart Matching](#smart-matching)
-   [Administrator Dashboard](#administrator-dashboard)
-   [API Overview](#api-overview)
-   [Security and Privacy](#security-and-privacy)
-   [Troubleshooting](#troubleshooting)
-   [Future Improvements](#future-improvements)
-   [Developer and Academic
    Information](#developer-and-academic-information)
-   [License](#license)

------------------------------------------------------------------------

## Overview

Losing personal belongings on a university campus can be frustrating.
Information about lost and found items is often scattered across group
chats, social media posts, and informal conversations. CampusFind aims
to make this process more organized by bringing reports together in one
searchable website.

Students can create an account, submit a lost or found report, browse
reports, and review possible matches. Users can manage their own reports
through a personal dashboard. An administrator area provides an overview
of platform activity and tools for moderating reports.

## Features

### Student accounts

-   Register and sign in to a student account.
-   Authenticated access to report publishing and personal report
    management.
-   Passwords are stored as password hashes rather than plain-text
    passwords.
-   Role-based authorization for administrator-only API operations.

### Lost and found reports

-   Submit lost-item and found-item reports.
-   Include a title, description, category, campus location, date, and
    optional image URL.
-   Browse available reports.
-   Search, filter, and navigate report listings.
-   View report details and publisher contact information where
    provided.
-   Manage your own submitted reports from the dashboard.
-   Mark an item as claimed when it has been returned to its owner.

### Smart item matching

-   Request possible matches for a report.
-   Compare report categories, title and description keywords, and
    location.
-   Display ranked suggestions with similarity scores.
-   Open a suggested report from the matching panel.
-   Treat suggestions as recommendations that should be checked by
    people.

### User interface

-   Responsive layout for desktop and mobile screens.
-   Light and dark themes.
-   Dedicated About, FAQ, and How It Works pages.
-   Theme-aware confirmation and alert dialogs for supported actions.
-   Clear report status labels for LOST, FOUND, and CLAIMED.

### Administrator area

-   Administrator-only overview and report statistics.
-   Review recent reports.
-   Change report status.
-   Remove inappropriate or outdated reports.
-   Backend authorization checks protect administrator API routes.

------------------------------------------------------------------------

## Technology Stack

  -----------------------------------------------------------------------
  Area                    Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Runtime                 Node.js                 JavaScript runtime

  Backend framework       Express.js              REST API and
                                                  server-side routing

  Frontend page server    Express.js              Serves the website

  Templates               EJS                     Dynamic HTML rendering

  Frontend                HTML, CSS, JavaScript   Browser interface and
                                                  interactions

  Styling                 Tailwind CSS and custom Layout, responsive
                          CSS                     styling, and themes

  Database                PostgreSQL              Persistent relational
                                                  data

  ORM                     Prisma                  Database schema and
                                                  queries

  Authentication          JSON Web Tokens (JWT)   Authenticated API
                                                  access

  Password hashing        bcryptjs                Password hash
                                                  generation and
                                                  verification

  Validation              express-validator       Request validation

  Security middleware     Helmet, CORS,           HTTP security headers,
                          express-rate-limit      cross-origin
                                                  configuration, and API
                                                  rate limiting

  Development             nodemon                 Automatic server
                                                  restart during
                                                  development
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Application Architecture

CampusFind uses a separated frontend and backend:

1.  The **frontend** runs an Express server and renders EJS pages.
2.  Browser-side JavaScript sends HTTP requests to the backend API.
3.  The **backend** validates requests, checks authentication and
    authorization, and runs application logic.
4.  **Prisma** communicates with the PostgreSQL database.
5.  The backend returns JSON responses that the frontend uses to update
    the interface.

Typical local development addresses:

  Service            Address
  ------------------ ------------------------------------
  Frontend website   `http://localhost:3000`
  Backend API        `http://localhost:5000`
  API health check   `http://localhost:5000/api/health`

------------------------------------------------------------------------

## Project Structure

``` text
CampusFind/
│
├── frontend/
│   ├── public/
│   │   ├── css/
│   │   │   └── style.css
│   │   └── js/
│   │       └── app.js
│   │
│   ├── views/
│   │   ├── partials/
│   │   │   ├── head.ejs
│   │   │   ├── nav.ejs
│   │   │   └── footer.ejs
│   │   ├── about.ejs
│   │   ├── admin.ejs
│   │   ├── auth.ejs
│   │   ├── browse.ejs
│   │   ├── dashboard.ejs
│   │   ├── faq.ejs
│   │   ├── how-it-works.ejs
│   │   ├── index.ejs
│   │   └── submit.ejs
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
└── README.md
```

------------------------------------------------------------------------

## Requirements

Install the following before running the project:

-   **Node.js LTS** (includes npm)
-   **PostgreSQL**
-   **Git** (recommended for cloning and version control)
-   A code editor such as **Visual Studio Code**

The commands below use Windows PowerShell, but the equivalent npm and
Prisma commands can also be used on macOS or Linux.

------------------------------------------------------------------------

## Getting Started

### 1. Get the project

Clone your GitHub repository:

``` bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CampusFind
```

Alternatively, download the repository as a ZIP file and extract it.

### 2. Create a PostgreSQL database

Create a database for the project. For example:

``` sql
CREATE DATABASE campus_lost_found;
```

You can create the database using pgAdmin or the PostgreSQL command
line.

### 3. Configure the backend

Open a terminal in the `backend` directory:

``` powershell
cd backend
```

Install dependencies:

``` bash
npm install
```

Copy the example environment file:

``` powershell
Copy-Item .env.example .env
```

Open `backend/.env` and update the database connection string and JWT
secret. See [Environment Configuration](#environment-configuration).

Generate the Prisma client:

``` bash
npx prisma generate
```

Apply the Prisma schema to the database:

``` bash
npx prisma db push
```

> Run `db push` when creating or intentionally synchronizing the
> database schema. If you are updating an existing installation, back up
> the database first. Never use a database reset command on a database
> containing data you need to keep.

### 4. Configure the frontend

Open a second terminal in the `frontend` directory:

``` powershell
cd frontend
```

Install dependencies:

``` bash
npm install
```

Copy the example environment file:

``` powershell
Copy-Item .env.example .env
```

Confirm that `API_BASE_URL` points to the backend API. The default local
value is shown below.

------------------------------------------------------------------------

## Environment Configuration

### Backend: `backend/.env`

``` env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/campus_lost_found?schema=public"
JWT_SECRET="replace-this-with-a-long-random-secret"
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

  -----------------------------------------------------------------------
  Variable                            Description
  ----------------------------------- -----------------------------------
  `PORT`                              Port used by the backend API

  `NODE_ENV`                          Application environment, such as
                                      `development` or `production`

  `DATABASE_URL`                      PostgreSQL connection string

  `JWT_SECRET`                        Private secret used to sign
                                      authentication tokens

  `JWT_EXPIRES_IN`                    Token validity duration

  `FRONTEND_URL`                      Allowed frontend origin for CORS
  -----------------------------------------------------------------------

Replace `YOUR_PASSWORD` with the password for your local PostgreSQL
user. Use a long, unique JWT secret. Do not publish real credentials.

### Frontend: `frontend/.env`

``` env
PORT=3000
API_BASE_URL=http://localhost:5000/api
```

  Variable         Description
  ---------------- -----------------------------------
  `PORT`           Port used by the frontend website
  `API_BASE_URL`   Base URL of the backend API

If the backend is hosted elsewhere, update `API_BASE_URL` to the
deployed API address and configure the backend's `FRONTEND_URL` to match
the website's origin.

------------------------------------------------------------------------

## Running the Application

CampusFind uses two servers, so keep two terminals open during local
development.

### Terminal 1 --- Backend

``` powershell
cd backend
npm run dev
```

The API should be available at:

`http://localhost:5000`

### Terminal 2 --- Frontend

``` powershell
cd frontend
npm run dev
```

Open the website:

`http://localhost:3000`

### Verify the backend

Visit:

`http://localhost:5000/api/health`

A successful response indicates that the API server is running. This
health check does not by itself confirm that every database operation is
working.

For production mode, use the `start` script in each application's
directory:

``` bash
npm start
```

------------------------------------------------------------------------

## How to Use CampusFind

1.  Open the website and create a student account.
2.  Sign in with the registered account.
3.  Open the report submission page.
4.  Choose whether the item is LOST or FOUND and complete the report
    details.
5.  Browse reports to search for an item.
6.  Use **Find Smart Matches** on a report to see possible related
    reports.
7.  Open a suggested report to inspect its information.
8.  Use the publisher contact information shown on the report when
    appropriate.
9.  When an item has been returned, the report publisher can mark it as
    CLAIMED.
10. Use the personal dashboard to review and manage your own reports.

Only publish information that is appropriate to share. Avoid including
sensitive personal information in public report descriptions.

------------------------------------------------------------------------

## Smart Matching

The matching service calculates a similarity score using report
information:

-   **Text similarity:** compares meaningful words from the title and
    description.
-   **Category similarity:** gives additional weight when categories
    match.
-   **Location similarity:** gives additional weight when the location
    descriptions overlap.
-   **Report status:** gives a small boost when comparing a LOST report
    with a FOUND report.

The service ranks candidates and returns a limited set of the
highest-scoring suggestions.

### Important limitation

The feature is an **AI-style, rule-based matching demonstration**, not a
trained artificial-intelligence model. It does not learn from user
behavior and does not call an external AI provider. A high score does
not prove that two reports refer to the same physical item. Users should
verify details before arranging a return.

------------------------------------------------------------------------

## Administrator Dashboard

The administrator area is intended for trusted campus or project
administrators. The frontend includes an administrator page, while the
backend protects administrator API routes with authentication and
role-based middleware.

Administrator API capabilities include:

-   Viewing user and report totals.
-   Viewing LOST, FOUND, and CLAIMED report counts.
-   Reviewing recent reports.
-   Updating a report's status.
-   Deleting a report when moderation is necessary.

### Assigning an administrator

New accounts have the `USER` role by default. To promote a trusted
account:

1.  Back up the PostgreSQL database.

2.  Ensure the database schema includes the `role` field defined in
    `backend/prisma/schema.prisma`.

3.  If the existing database has not yet been updated for the role
    field, run these commands from `backend`:

    ``` bash
    npx prisma db push
    npx prisma generate
    ```

4.  Run the following SQL in pgAdmin or a PostgreSQL query tool,
    replacing the email with the account to promote:

    ``` sql
    UPDATE "User"
    SET "role" = 'ADMIN'
    WHERE "email" = 'admin@example.com';
    ```

5.  Sign out and sign back in so the account receives a fresh
    authentication token containing its updated role.

6.  Open the administrator page at `http://localhost:3000/admin`.

Only promote accounts controlled by trusted administrators. Do not give
every user the `ADMIN` role. The backend must remain the authority for
access control; hiding an admin link in the frontend is not sufficient
security.

------------------------------------------------------------------------

## API Overview

The backend exposes a REST API under `/api`.

### Health

  Method   Endpoint        Purpose
  -------- --------------- --------------------------------------------
  GET      `/api/health`   Check whether the API server is responding

### Authentication

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  POST                    `/api/auth/register`    Register a user

  POST                    `/api/auth/login`       Authenticate a user

  GET                     `/api/auth/me`          Get the current
                                                  authenticated user's
                                                  information
  -----------------------------------------------------------------------

### Items

  --------------------------------------------------------------------------------
  Method            Endpoint                   Purpose           Access
  ----------------- -------------------------- ----------------- -----------------
  GET               `/api/items`               List, search,     Public
                                               filter, and       
                                               paginate reports  

  GET               `/api/items/:id`           Get one report    Public

  GET               `/api/items/user/mine`     Get the signed-in Authenticated
                                               user's reports    

  GET               `/api/items/:id/matches`   Get suggested     Authenticated
                                               matches for a     
                                               report            

  POST              `/api/items`               Create a report   Authenticated

  PATCH             `/api/items/:id`           Update an owned   Authenticated
                                               report            

  DELETE            `/api/items/:id`           Delete an owned   Authenticated
                                               report            
  --------------------------------------------------------------------------------

### Administrator

All administrator endpoints require a valid authenticated administrator
account.

  -------------------------------------------------------------------------------
  Method                  Endpoint                        Purpose
  ----------------------- ------------------------------- -----------------------
  GET                     `/api/admin/overview`           Retrieve administrator
                                                          statistics and recent
                                                          reports

  PATCH                   `/api/admin/items/:id/status`   Change a report status

  DELETE                  `/api/admin/items/:id`          Remove a report
  -------------------------------------------------------------------------------

Protected endpoints use a bearer token:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

The exact request fields and response structures are defined in the
backend validators, controllers, and services.

------------------------------------------------------------------------

## Security and Privacy

-   Keep `.env` files out of GitHub. The frontend and backend
    `.gitignore` files exclude `.env`.
-   Never commit database passwords, JWT secrets, private keys, or real
    user credentials.
-   Use a strong, unique JWT secret outside local development.
-   Use HTTPS for a publicly deployed website and API.
-   Restrict CORS to the actual frontend origin in production.
-   Keep dependencies updated and review security advisories.
-   Give administrator privileges only to trusted accounts.
-   Do not expose private information in public item descriptions.
-   Use test accounts and demonstration contact information when
    presenting the project.
-   Arrange item handovers in a safe, public campus location.

Before publishing, verify that no real `.env` file or secret has been
staged or committed:

``` bash
git status
```

If a secret has already been pushed to a public repository, changing the
local file is not enough. Rotate the exposed credential.

------------------------------------------------------------------------

## Troubleshooting

### `Missing required environment variable: DATABASE_URL` or `JWT_SECRET`

-   Confirm that `backend/.env` exists.
-   Check that the variable names are spelled correctly.
-   Restart the backend after changing `.env`.

### Prisma cannot connect to PostgreSQL

-   Confirm PostgreSQL is running.
-   Check the database name, username, password, host, and port in
    `DATABASE_URL`.
-   Confirm that the database exists.
-   Run `npx prisma generate` from the `backend` directory.

### Frontend cannot reach the API

-   Confirm the backend is running.
-   Check `API_BASE_URL` in `frontend/.env`.
-   Confirm the backend port matches the URL.
-   Check the browser console and backend terminal for errors.

### Administrator page says access is denied

-   Confirm that the account's database role is `ADMIN`.
-   Sign out and sign back in after changing the role.
-   Confirm that the backend schema has been synchronized with the
    `role` field.
-   Do not try to solve authorization problems by only changing frontend
    code.

### Changes do not appear in the browser

-   Restart the relevant development server.
-   Hard-refresh the browser (`Ctrl + F5`).
-   Check that the file was replaced in the correct project directory.

------------------------------------------------------------------------

## Future Improvements

Possible future development directions include:

-   Integrating a trained machine-learning model or an external AI
    service for semantic image and text matching.
-   Adding image upload and image-based similarity instead of relying
    only on image URLs.
-   Adding email or in-app notifications for likely matches.
-   Adding report verification and claim-request workflows.
-   Improving accessibility and multilingual support.
-   Adding automated tests for API routes and user workflows.
-   Adding audit logs for administrator actions.
-   Deploying with managed PostgreSQL, HTTPS, monitoring, and automated
    backups.

These are potential enhancements and should not be interpreted as
features that are already implemented.

------------------------------------------------------------------------

## Developer and Academic Information

  -----------------------------------------------------------------------
  Field                               Information
  ----------------------------------- -----------------------------------
  Project                             CampusFind --- Smart Campus Lost &
                                      Found Portal with AI Item Matching

  Developer                           **David**

  Institution                         **Kardan University**

  Registration Number                 **22-685064**

  Course                              **Web Engineering**

  Project Type                        Full-stack web application

  Primary Languages                   JavaScript, HTML, CSS, SQL
  -----------------------------------------------------------------------

CampusFind was developed as an academic project to demonstrate practical
web engineering concepts, including frontend development, server-side
programming, REST API design, authentication, authorization, relational
database management, CRUD operations, and application deployment.

------------------------------------------------------------------------

## License

No open-source license has been specified for this repository yet.
Unless a license file is added, the project remains under the default
copyright terms of its owner. If you intend to let others use, modify,
or redistribute the code, choose and add an appropriate `LICENSE` file.
