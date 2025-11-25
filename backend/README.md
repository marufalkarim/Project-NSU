# Crime Reporter — Backend

This is the backend API for the Crime Reporter project. It provides authentication, post reporting, comments (with proof), voting, and admin actions.

## Tech stack
- Node.js + Express
- Prisma + SQLite (for a quick local development DB)
- Multer for uploads
- Sharp for image processing
- JWT for session/auth

## Setup
1. Install dependencies

```powershell
cd backend
npm install
```

2. Set environment

- Copy `.env.example` to `.env` and update values

3. Run prisma migrations and seed

```powershell
npx prisma migrate dev --name init
npm run seed
```

4. Start server

```powershell
npm run dev
```

## Endpoints
- `GET /api/divisions` — list divisions and districts
- `POST /api/auth/register` — register (name, email, password, phone)
- `POST /api/auth/login` — login returns access & refresh tokens
- `POST /api/auth/request-otp` — request OTP (stub that logs the OTP)
- `POST /api/auth/verify-otp` — verify OTP for phone or password reset
- `POST /api/posts` — create a crime post (requires verified user, at least an image)
- `GET /api/posts` — list posts with pagination, filtering, and search
- `GET /api/posts/:id` — get post with details, comments and votes
- `POST /api/posts/:id/comment` — comment with mandatory proof (multipart)
- `POST /api/posts/:id/vote` — upvote or downvote (+1/-1)
- `GET /api/users/:id` — user profile with posts
- `PUT /api/users/:id` — update profile (avatar upload, bio)
- `POST /api/admin/ban-user/:id` — admin ban
- `DELETE /api/admin/post/:id` — admin delete post
- `DELETE /api/admin/comment/:id` — admin delete comment
- `POST /api/admin/comment/:id/verify` — admin verify comment (affects score)

## Notes
- All OTP and AI features are implemented as stubs (for a hackathon prototype). Integrate a real SMS provider and OpenAI or an image captioning API for production.
- File uploads are stored under `/uploads` with image compression via Sharp.
- Ensure `.env` has strong secrets for production use.
