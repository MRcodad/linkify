<div align="center">

# Linkify

### A clean, self-hosted URL shortener with analytics and an admin dashboard.

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-43853d?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003b57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Created by [MRcodad](https://github.com/MRcodad)**

</div>

---

## Overview

Linkify is a lightweight URL-shortening application built with Node.js, Express, and SQLite. It lets visitors create short links, use custom aliases, generate QR codes, and optionally set expiration dates. A private admin dashboard provides tools to review and manage links.

It is designed to be straightforward to run locally or deploy on your own server, without requiring an external database service.

## Features

- **Short links:** generate compact random codes or choose a custom alias.
- **Custom titles:** add a readable title to a link.
- **Expiration:** optionally set a date and time after which a link expires.
- **QR codes:** generate and download a PNG QR code for an active link.
- **Click analytics:** view click totals, timestamps, referrers, and user-agent information.
- **Admin dashboard:** sign in to search, inspect, enable, disable, and delete links.
- **SQLite storage:** keep application data locally; no external database is required.
- **Security basics:** Helmet headers, request rate limits, HTTP(S)-only destination validation, and session-based admin authentication.
- **Docker support:** run the app with Docker Compose.

## Screenshots

### Home page

![Linkify home page](docs/screenshots/home.png)

### Features

![Linkify features section](docs/screenshots/features.png)

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Server | Express 4 |
| Database | SQLite with better-sqlite3 |
| Sessions | express-session + SQLite session store |
| Security | Helmet, express-rate-limit, input validation |
| QR generation | qrcode |
| Containerization | Docker and Docker Compose |

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- Git (for cloning the repository)

## Quick start

### 1. Get the source code

```bash
git clone https://github.com/MRcodad/linkify.git
cd linkify
```

> If you choose a different repository name on GitHub, replace `linkify` in the clone URL and folder command with your actual repository name.

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

macOS / Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and set your own strong credentials and secret before running the app. Never publish this file.

Generate a session secret with:

```bash
openssl rand -hex 32
```

### 4. Start Linkify

Development mode:

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

Open these addresses in your browser:

- Main application: `http://localhost:3000`
- Admin dashboard: `http://localhost:3000/admin.html`

Sign in using the `ADMIN_USERNAME` and `ADMIN_PASSWORD` values configured in `.env`.

## Environment configuration

| Variable | Purpose | Default / example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | HTTP port | `3000` |
| `BASE_URL` | Public base URL used for generated short links | `http://localhost:3000` |
| `SESSION_SECRET` | Signs admin session cookies | Replace with a long random value |
| `ADMIN_USERNAME` | Admin dashboard username | `admin` in example |
| `ADMIN_PASSWORD` | Admin dashboard password | Replace immediately |
| `DATABASE_PATH` | SQLite database location | `./data/linkify.sqlite` |
| `TRUST_PROXY` | Trust one reverse proxy when deployed behind one | `false` |

For production, set `NODE_ENV=production`, use an HTTPS `BASE_URL`, and choose unique credentials and a strong `SESSION_SECRET`. Set `TRUST_PROXY=true` only when the app is behind a reverse proxy that you control.

## API reference

### Create a short link

`POST /api/links`

Example request:

```json
{
  "url": "https://example.com/articles/a-long-page",
  "customCode": "my-article",
  "title": "My article",
  "expiresAt": "2030-01-01T00:00:00.000Z"
}
```

Only `url` is required. `customCode`, `title`, and `expiresAt` are optional.

Example response:

```json
{
  "code": "my-article",
  "shortUrl": "https://short.example/my-article",
  "originalUrl": "https://example.com/articles/a-long-page",
  "expiresAt": "2030-01-01T00:00:00.000Z"
}
```

### Other public endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/links/:code/qr` | Download a QR code PNG for an active, unexpired link |

### Admin endpoints

These endpoints require an authenticated admin session.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/login` | Sign in |
| `POST` | `/api/admin/logout` | Sign out |
| `GET` | `/api/admin/me` | Check current session |
| `GET` | `/api/admin/stats` | Read dashboard statistics |
| `GET` | `/api/admin/links` | List links |
| `PATCH` | `/api/admin/links/:id` | Enable or disable a link |
| `DELETE` | `/api/admin/links/:id` | Delete a link |

## Docker

Create and configure `.env` first, then run:

```bash
docker compose up -d --build
```

View logs:

```bash
docker compose logs -f
```

The local `data/` directory is used for persistent SQLite data. Back it up regularly.

## Production deployment notes

For a VPS deployment:

1. Install Node.js 20+ and Git.
2. Clone the repository and run `npm ci --omit=dev` (after a lockfile has been generated and committed), or `npm install --omit=dev`.
3. Create `.env` and configure production values.
4. Run the application under a dedicated, unprivileged service account using systemd or another process manager.
5. Put Nginx or Caddy in front of the Node.js process and enable HTTPS.
6. If using a trusted reverse proxy, configure it to pass the original host and protocol, then set `TRUST_PROXY=true`.
7. Ensure the service account can write to `data/`, and back up that directory.

Do not expose the admin dashboard or production server without changing the example credentials and session secret.

## Security and privacy

- Use HTTPS for any public deployment.
- Never commit `.env`, session secrets, credentials, or database files.
- Use a unique, strong admin password and session secret.
- The current rate limits are held in memory and are per application process. Multi-instance deployments should use a shared rate-limit store.
- Click analytics stores referrer and user-agent information. Publish an appropriate privacy notice and follow the rules that apply to your deployment.
- This project does not currently include abuse reporting, malware scanning, CAPTCHA, or automated phishing detection. Add suitable operational safeguards before accepting links from untrusted users.

For security concerns, please do not post sensitive details in a public issue. Contact the maintainer through the [GitHub profile](https://github.com/MRcodad).

## Development

```bash
npm install
npm run check
npm run dev
```

## Author

**MRcodad** — AI Developer | Code • Build • Automate

- GitHub: [@MRcodad](https://github.com/MRcodad)

## License

This project is released under the MIT License. See [LICENSE](LICENSE) for details.
