# OpenATS

> Open-source, AI-powered ATS. Publish job postings, parse CVs and score candidates. Self-hostable and free.

## Architecture and design decisions

OpenATS follows Domain-Driven Design with a ports and adapters architecture, separating domain, application, infrastructure, and presentation layers. Business rules stay independent of any framework or infrastructure detail, making AI providers, database adapters, and queue implementations replaceable.

CV processing runs asynchronously on BullMQ, so long-running parsing never blocks HTTP requests.

## Features

- **Job postings**: create, publish, unpublish, close, reopen and assign offers
- **Public job board**: candidates browse offers and apply with their CV
- **AI parsing**: CV data extracted by a vision model
- **Candidate scoring**: each candidacy is scored against the offer requirements
- **Pipeline**: advance, hire, reject or withdraw candidacies
- **Backoffice**: Next.js dashboard for offers, candidates, roles and settings
- **Auth and RBAC**: JWT access and refresh tokens, email verification ([how access control works](docs/RBAC.md))
- **Mail**: Amazon SES or SMTP

## AI providers

Set with `AI_PROVIDER` in `backend/.env`.

| Provider | Status |
|---|---|
| `xai` | Supported |
| `ollama` | Supported, optional container included |
| `openai`, `google` | Wired, not yet tested. Set `AI_VL_MODEL` and `AI_LLM_MODEL` |
| `deepseek` | Client written, not usable for CV parsing (needs vision) |

## Known limitations

- The settings page stores AI provider, model and key, but the API and worker **still read `.env`**. Stored keys are not encrypted.
- The application form only accepts PDF. DOCX, JPG and PNG are handled by the worker but not validated end to end.

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js + TypeScript |
| API | Fastify |
| Frontend | Next.js, React, Tailwind CSS |
| Database | PostgreSQL + Drizzle ORM |
| Queues | BullMQ + Redis |
| AI | Vercel AI SDK (cloud providers), Ollama HTTP API |

## Getting started (development)

You need Docker with Docker Compose.

```bash
cp backend/.env.example backend/.env    # fill it in
cp frontend/.env.example frontend/.env

docker compose -f docker-compose.dev.yaml up -d
docker compose -f docker-compose.dev.yaml exec backend npm run seed
```

The frontend runs on http://localhost:3000 and the API on http://localhost:6500. Migrations run when the backend starts.

The development database uses `root` / `root`: set `DB_USER`, `DB_PASSWORD` and `DATABASE=postgres` to match.

> **Warning:** the seed adds sample data and an `admin@openats.dev` user with a public, weak password unless `SEED_ADMIN_PASSWORD` is set (`deploy.sh` asks for it).

### Local AI with Ollama

Set `AI_PROVIDER=ollama`, then:

```bash
docker compose -f docker-compose.dev.yaml --profile ollama up -d
docker compose -f docker-compose.dev.yaml exec ollama ollama pull qwen2.5vl:7b
docker compose -f docker-compose.dev.yaml exec ollama ollama pull qwen2.5:7b
```

It runs on CPU unless you configure GPU access. To use an Ollama running elsewhere, export `OLLAMA_BASE_URL` before `docker compose up`.

## Production

`docker-compose.yaml` runs the app behind Caddy. On the server, run:

```bash
./deploy.sh
```

It asks for the domain, AI provider, mail and admin password, generates the secrets, writes the `.env` files and starts the stack. Nothing changes until you confirm.

## Development without containers

```bash
cd backend
npm install
npm run dev         # API
npm run bull        # worker
npm run typecheck
npm test
```

API requests are available as a Bruno collection in `api-tests`.

## License

GNU AGPL. See [LICENSE.md](LICENSE.md).
