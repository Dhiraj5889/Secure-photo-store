# Secure Photo Gallery

Modern multi-page photo gallery with JWT authentication, per-user private galleries, AES-256 encrypted storage, and an admin panel.

## Stack

- **Frontend:** React 18, Vite, React Router
- **Backend:** Express, MongoDB (Mongoose), Multer, bcrypt, JWT

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Environment variables

### Server (`server/.env`)

Copy from `server/.env.example`:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string (**required**) |
| `JWT_SECRET` | Secret for signing tokens (**required in production**) |
| `ENCRYPTION_KEY` | 32-byte hex key for AES-256 |
| `ENCRYPTION_IV` | 16-byte hex IV |
| `ADMIN_EMAIL` | Optional — new registrations with this email get `ADMIN` role |
| `CLIENT_ORIGIN` | Optional CORS origin (e.g. `http://localhost:5173`) |
| `PORT` | API port (default `3001`) |

### Frontend (optional `.env` in project root)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL (default `http://127.0.0.1:3001`) |

## Commands

```bash
npm install
cd server && npm install

# Terminal 1 — API
cd server && npm run dev

# Terminal 2 — frontend
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://localhost:3001  

## Database schema

### User

`name`, `email`, `password` (bcrypt), `role` (`USER` | `ADMIN`), timestamps

### Photo

`filename`, `originalName`, `filepath`, `mimeType`, `size`, `uploadedBy` (User ref), timestamps

Legacy photos without `uploadedBy` are excluded from user-scoped queries.

## API summary

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET/PATCH /api/auth/me`, `POST /api/auth/change-password`
- **Photos:** `POST /api/photos/upload`, `GET /api/photos/my`, `GET /api/photos/stats`, `GET /api/photos/serve/:filename`, `DELETE /api/photos/:id`
- **Admin (ADMIN only):** `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`, `GET /api/admin/photos`, `DELETE /api/admin/photos/:id`

See source in `server/routes/` for details.

## Testing

**User:** Register → Login → Dashboard → Upload → Gallery → Delete → Profile → Logout  

**Admin:** Login as admin → Admin dashboard → Users / All photos  

**Security:** Cross-user gallery access, admin API as USER, unauthenticated protected routes, cross-user delete should all fail with 401/403.
