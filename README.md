# Crime Reporter — Fullstack Hackathon Project

[![Frontend Deploy](https://github.com/marufalkarim/Project-NSU/actions/workflows/frontend-deploy.yml/badge.svg)](https://github.com/marufalkarim/Project-NSU/actions/workflows/frontend-deploy.yml) [![Backend CI](https://github.com/marufalkarim/Project-NSU/actions/workflows/backend-deploy.yml/badge.svg)](https://github.com/marufalkarim/Project-NSU/actions/workflows/backend-deploy.yml)
\
[Visit site](https://marufalkarim.github.io/Project-NSU/)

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

## Deploying the frontend (GitHub Pages)

A GitHub Actions workflow is included at `.github/workflows/frontend-deploy.yml` that builds the Vite frontend and deploys the `dist` output to GitHub Pages automatically when you push to `main`.

Tip: After the first push you may need to enable Pages in your repo settings and choose `GitHub Pages` or confirm publishing from the `pages` environment which is created by the Action.
	- If your site returns 404 or assets are missing, make sure the `base` field in Vite config is set to your repository name, e.g. `vite.config.js` base: '/Project-NSU/'.

## Deploying the backend

A GitHub Actions workflow is included at `.github/workflows/backend-deploy.yml`. The workflow is a template and will:
- Build the backend and run placeholder tests/linting
- Build a Docker image for the backend
- Optionally push it to GitHub Container Registry (GHCR) if you set `secrets.GHCR_PAT` (or if `GITHUB_TOKEN` has write access to packages)
- Optionally trigger a Render.com service deploy if `secrets.RENDER_API_KEY` and `secrets.RENDER_SERVICE_ID` are set

How to configure deployment secrets (recommended):
1. GHCR (GitHub Container Registry) - publish image:
	- Create a GitHub Personal Access Token (PAT) with `write:packages` and `repo` scope.
	- Set it as a repository secret `GHCR_PAT` (Repository: Settings -> Secrets and variables -> Actions -> New repository secret) or rely on `GITHUB_TOKEN` if you want built-in permissions.

2. Render target (optional) - trigger an auto deploy:
	- Create a web service on Render and link it to this repository OR take note of a `serviceId`.
	- Create an `API Key` on Render (Account -> API keys).
	- Add the render API key as `RENDER_API_KEY` and the service id as `RENDER_SERVICE_ID` repository secrets.

3. Heroku 
	- If you prefer Heroku, replace the Render `curl` call in `.github/workflows/backend-deploy.yml` with `heroku` CLI steps and set `HEROKU_API_KEY` as a secret.

## Pages & CI notes
- GitHub Pages will serve the frontend from the `pages` environment (default) after `frontend-deploy` workflow runs successfully.
- Backend CD requires secrets and a target hosting provider. By default the workflow is a template and will not perform any production deploy steps until you configure them.

## How to try
- Register via `/register`, OTP is logged in backend logs (local). Verify OTP using `/api/auth/verify-otp`.
- Login and use `CreatePost` with at least one image.

## Licensing
This project is a hackathon prototype. For production use ensure proper configuration for secrets, permission, and third-party services.
