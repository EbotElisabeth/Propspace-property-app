# PropSpace — Property Listing App

A full-stack property listing application built for the LM exam project (Section C).
Users can register, log in, manage their account, and create/view/update/delete property
listings for rent or sale. Includes public search/filtering and a private "My Listings" dashboard.

## Tech Stack

- **Frontend:** React (Vite) + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (JSON Web Tokens) + bcrypt password hashing

## Project Structure

```
PropSpace/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Business logic / validation (service layer)
│   ├── middleware/       # JWT auth guard + centralized error handler
│   ├── models/           # Mongoose schemas (User, Property)
│   ├── routes/           # Thin route definitions, delegate to controllers
│   ├── app.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/           # Axios instance + global auth interceptor
    │   ├── components/    # PropertyCard, FilterSidebar, InputField, Navbar, etc.
    │   ├── context/       # AuthContext (global auth state)
    │   ├── pages/         # Home, Dashboard, Login, Register, Profile, etc.
    │   └── styles/
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- A running MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set MONGO_URI, JWT_SECRET, etc.
npm run dev      # or: npm start
```

The API will run at `http://localhost:5000` by default. Health check: `GET /api/health`.

### 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your backend runs on a different URL
npm run dev
```

The app will be available at `http://localhost:5173`.

## API Overview

### Auth (`/api/auth`)
| Method | Endpoint        | Access     | Description                          |
|--------|-----------------|------------|---------------------------------------|
| POST   | `/register`     | Public     | Register with username, email, password |
| POST   | `/login`         | Public     | Log in, returns JWT + user            |
| GET    | `/me`            | Protected  | Get current user profile              |
| PUT    | `/me`            | Protected  | Update profile (username, phone, avatar) |
| PUT    | `/password`      | Protected  | Change password (verifies old password) |

### Properties (`/api/properties`)
| Method | Endpoint            | Access            | Description                                 |
|--------|----------------------|-------------------|----------------------------------------------|
| GET    | `/`                   | Public            | Public feed, supports `city`, `minPrice`, `maxPrice`, `propertyType`, `page` query params |
| GET    | `/mine`               | Protected         | Listings owned by the logged-in user        |
| GET    | `/:id`                | Public            | Single property detail                      |
| POST   | `/`                   | Protected         | Create a new listing                        |
| PUT    | `/:id`                | Protected + Owner | Update a listing (server enforces ownership) |
| DELETE | `/:id`                | Protected + Owner | Delete a listing (server enforces ownership) |

HTTP status codes follow the spec: `200/201` success, `400` invalid payload, `401/403` auth
failures or cross-user modification attempts, `404` not found.

## Key Design Decisions

- **Layered backend:** Routes only parse params and delegate; controllers hold validation and
  business logic; Mongoose models are the data repository layer.
- **Ownership enforcement:** Every update/delete checks `property.owner` against the
  authenticated user's ID server-side — the client's claimed identity is never trusted.
- **Password security:** Passwords are salted and hashed with bcrypt via a Mongoose pre-save hook;
  password change requires verifying the old password first.
- **Frontend lifecycle hygiene:** Data fetching runs once on mount via `useEffect`, with cleanup
  flags (`isMounted`) to avoid state updates after unmount.
- **Global auth interceptor:** A single Axios instance attaches the JWT to every request and
  redirects to `/login` automatically on a 401 response.
- **Route guards:** `ProtectedRoute` redirects unauthenticated users straight to `/login`,
  preserving their intended destination.
- **UX states:** Every data-driven page explicitly renders Loading / Empty / Error states instead
  of crashing or showing a blank screen.

## Notes for Submission

This repository is ready to be pushed to a public GitHub repo as required by the exam
instructions. Remember to:
1. Create a new public GitHub repository.
2. Push the full `PropSpace/` folder (including this README).
3. Add your own `.env` values locally — do **not** commit `.env` (already in `.gitignore`).
4. Submit the repository URL via the project form.
