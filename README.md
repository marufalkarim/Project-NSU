# Crime Reporter — Fullstack Hackathon Project

This workspace contains a backend (Node/Express/Prisma) and a minimal frontend (React + Vite) for the Crime Reporter app.

## Quick start

Backend
```powershell
cd backend
npm install
copy .env.example .env
# set env values
npx prisma migrate dev --name init
npm run seed
npm run dev
```

Frontend
```powershell
cd frontend
npm install
npm run dev
```

Now open http://localhost:5173 (Vite default port) to access the frontend and http://localhost:4000 for the backend.

## Features implemented
- User registration, login, refresh token
- Phone OTP (stub) and user verification
- Image upload (required for posting) and compression with Sharp
- Auto-generated AI image description (stub)
- Post, comment (with proof), upvotes/downvotes, post verification score
- Admin actions: ban user, delete post/comment, verify comment/post
- Divisions & districts JSON (seeded)

## Notes
This is a prototype intended for hackathon use. OTP, AI, and media handling are stubs for local demo. Integrate proper SMS and AI services for production.
