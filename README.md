# Intimacy Two (Private, Two-User, Self-Hosted)

A private, secure, mobile‑first intimacy web app for exactly two users.

## Stack
- Frontend: Next.js 14 (App Router) + TypeScript + Tailwind
- Backend API: Node.js (Express + TypeScript)
- DB: Postgres 16
- Object Storage: MinIO (S3 compatible)
- Chat: VoceChat
- LLM: OpenWebUI + Ollama (local NSFW model via OpenAI-compatible API)
- TTS: Piper (via REST proxy). Falls back to Browser TTS if unavailable.
- Proxy: Caddy (HTTPS with Let's Encrypt)

## One‑shot Setup
```bash
chmod +x setup.sh
./setup.sh
```
- Prompts for domain and emails for the two users
- Generates `.env` with strong secrets
- Builds and starts all containers
- Seeds two users and locks registration
- Verifies health of core services
- Prints your onboarding URL

## Login
- Two users only, created from `.env` during first boot.
- JWT auth, no open registration.

## Main Features
- Private chat (VoceChat embedded)
- Appointments booking
- Fantasy journal
- Kink quiz
- Scene builder
- Erotica stories with TTS (local LLM + Piper)
- Media to MinIO with blur‑to‑reveal
- Health dashboard for all services
- Backup/Restore UI (DB + media)

## Scripts
- Build: `npm ci && npm run build` (handled in Docker)
- Lint: `npm run lint`
- Type check: `npm run typecheck`

## Troubleshooting
- See `docs/TROUBLESHOOTING.md`
- Health: open `https://<your-domain>/health`
