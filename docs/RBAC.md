# Access control (RBAC)

Authentication is JWT based. Each protected route requires one permission
(`resource:read` or `resource:write`), granted through the user's roles.

## Roles created by the seed

| Role | Permissions |
|---|---|
| `admin` | All of them |
| `recruiter` | Read and write on `jobs`, `candidates` and `applications` |
| `viewer` | Every `:read` permission except `settings:read` |

The seed creates the three roles but only an `admin` user.

## No ownership checks, on purpose

Permissions are **role based only**. A route checks what the user's role may do,
never who owns the record. Any recruiter can read and change any job posting,
candidate or candidacy, including advancing, hiring or rejecting.

This is a design decision: one OpenATS instance serves **one recruiting team**
that shares its pipeline. It is **not multi-tenant**. Do not host people who must
not see each other's data on the same instance.

## Known gaps

- `GET /stats` requires authentication but no specific permission.
- `GET /me` requires `users:read`, which `recruiter` does not have.
- `GET /roles/:uuid` only answers for the authenticated user's own uuid.

## Public routes

`/public/offers`, `/public/offers/:uuid`, `/postulation/:uuid` (CV upload),
`/health`, `/login`, `/refresh`, `/logout` and `/verify`.

All routes are served under `/api/v1`.
