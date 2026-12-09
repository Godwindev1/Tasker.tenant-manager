# Tenant Manager

Multi-tenant account and API key management. Tenants register, sign in with a password and one-time code or with Google, and manage the API keys they use to call the Tenant API.

Built with an **Angular** frontend, an **Express.js backend-for-frontend (BFF)** and a **.NET 9 core API**. Browser tokens never touch the frontend: the BFF holds them and gives the browser a session cookie.

## Demo

Click a preview to play the recording.

**API keys, security settings and enabling two-factor authentication**

[![Demo: API keys and security settings](docs/demo/api-keys-and-security.jpg)](docs/demo/api-keys-and-security.mp4)

**Signing in with a two-factor code, then managing linked sign-in methods**

[![Demo: two-factor sign-in](docs/demo/two-factor-login.jpg)](docs/demo/two-factor-login.mp4)

## Screenshots

### API key dashboard

![API key dashboard showing active and revoked keys](docs/screenshots/api-keys.png)

### Security settings

![Security settings with email verification, password reset, two-factor authentication and linked sign-in methods](docs/screenshots/security-settings.png)

## Features

**Accounts and sign-in**
- Tenant registration, login, OTP and password reset endpoints.
- Sign in with password + OTP, or with Google OAuth.
- Several sign-in methods can be linked to one tenant account. The last remaining method cannot be removed.

**API keys**
- Create keys per environment (live or test) with a chosen expiry, or no expiry.
- Keys are shown once, at creation, behind a one-time copy modal.
- Revoke any key, with a confirmation step. Revoked keys stay visible in the list.
- Dashboard shows name, prefix, last four characters, expiry, status, created and revoked dates, and last use.

**Security settings**
- Account overview with user ID, email and last login.
- Email verification status.
- Password reset by emailed link.
- Two-factor authentication toggle, with a test code step before it is switched on.
- Linked sign-in methods (password, Google) with connect and remove.

## Architecture

```mermaid
flowchart LR
    B[Browser] --> A[Angular frontend]
    A --> X[Express.js BFF]
    X --> C[.NET 9 core API]
    X --> R[(Redis)]
    C --> S[(SQL Server)]
```

| Layer | Responsibility |
|---|---|
| **Angular frontend** | UI and UX, first-line auth guards. |
| **Express.js BFF** | Session management, auth flow orchestration, token refresh, custom guards, request relay to the core API. |
| **.NET 9 core API** | JWT schemes, HMAC filters, tenant verification, API key logic, data access. |

## Security design

- **Tokens stay off the frontend.** The BFF manages and caches JWTs and issues the browser a custom session cookie.
- **Sessions survive restarts.** Redis stores sessions, which also reduces database load.
- **One token flow for every sign-in method.** Password and Google sign-in share a JWT access + refresh token flow.
- **Revocable sessions.** Token versioning invalidates existing sessions, for example after a password reset.
- **Service-to-service authentication.** Sensitive account endpoints use HMAC authentication, with secret keys and request patterns known only to the BFF and the core API.
- **Rate limiting** on auth endpoints.
- **API key handling.**
  - Prefixed keys generated from 32 cryptographically random bytes.
  - Shown once, then stored only as SHA-256 hashes.
  - Tenant-scoped and verified on use, with expiry, revocation and metadata views.

## Tech stack

| Area | Technology |
|---|---|
| Frontend | Angular |
| BFF | Express.js, Node.js |
| Core API | ASP.NET Core (.NET 9), C# |
| Data | SQL Server, Redis |
| Messaging | RabbitMQ |
| Testing | xUnit |

## Testing

- The core API was developed test-first with automated **xUnit** tests.
- The Angular frontend and the BFF were tested manually.
- Tenant data isolation was demonstrated with **10 concurrent users**.

## Getting started

> Fill in the commands and ports for your repo; the steps below are the general shape.

**Prerequisites:** .NET 9 SDK, Node.js, SQL Server, Redis.

1. Clone the repository and open the folder.
2. Configure the core API (connection string, JWT settings, HMAC secret shared with the BFF, Google OAuth credentials).
3. Configure the BFF (core API URL, Redis URL, session and HMAC secrets).
4. Start the core API, then the BFF, then the Angular app.
5. Open `http://localhost:4200`.

## Project structure

```
<core-api>/   .NET 9 core API (and xUnit tests)
<bff>/        Express.js backend-for-frontend
<frontend>/   Angular app
docs/         Screenshots and demo recordings used in this README
```

## License

Add a license here.
