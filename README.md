# Rugby Stats App

Full-stack app for managing rugby teams, players, and match statistics.

- **Backend**: Node.js + Express, MongoDB (Mongoose)
- **Frontend**: Vite + React, TanStack Query, React Router, Ant Design, Tailwind CSS, Recharts

## Project structure

```
rugby-stats-app/
  server/     Express API
  client/     React frontend
```

## Data model

- **User** — email, password (hashed), role (`user` | `manager` | `admin`), deactivation flag
- **Team** — name, country, founded, players[], matches[]
- **Player** — profile fields (name, DOB/age, nationality, height, weight,
  positions, dominant hand/kicking foot, current club, previous clubs)
- **Match** — belongs to a Team: date, opponent, cards, scrums, lineouts, score
- **PlayerMatchStat** — one record per player per match: minutes played,
  attacking stats (tries, handling errors, points) and defensive stats
  (tackles attempted/completed, tackle %, missed/dominant tackles,
  defensive penalties). A player's career totals (matches played, minutes
  played, etc.) are calculated on the fly by aggregating these records —
  this keeps stats consistent instead of duplicating counters on Player.

## Access model

- **Public visitors** (no login required) can browse teams and players —
  team pages (with match history) and player pages (with stats) are read-only.
- **Staff** (`role: "admin"` or `role: "manager"`) log in at `/admin/login`
  (email + password, then an emailed one-time code) to reach the protected
  `/admin/*` dashboard, where create/update/delete operations for teams,
  players, matches, and stats live. A successfully-authenticated `user`
  account is rejected on the client.
- **Admins only** (`role: "admin"`) can additionally reach `/admin/users` to
  manage user accounts (create/deactivate/reactivate/delete) — managers are
  blocked from this page and its endpoints.
- There is no public self-signup UI; the `POST /api/auth/signup` endpoint
  exists on the server but always creates a plain `user` account. Staff
  (manager or admin) accounts are provisioned via `POST /api/users` by an
  existing admin.

## 1. Backend setup

```bash
cd server
cp .env.example .env
npm install
npm run dev      # starts on http://localhost:5000
```

`.env` needs a MongoDB connection string, a `TOKEN_SECRET` /
`HMAC_VERIFICATION_CODE_SECRET` (see the generation command in
`.env.example`), and `EMAIL_USER` / `EMAIL_PASS` for sending OTP and
password-reset codes.

API base path: `http://localhost:5000/api`

## 2. Frontend setup

```bash
cd client
cp .env.example .env
npm install
npm run dev      # starts on http://localhost:5173
```

## 3. Client routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Home — list of teams, and players filterable by team |
| `/teams/:id` | Public | Team profile — aggregated stats, match history, squad |
| `/players/:id` | Public | Player profile — career totals, per-team and per-match stats |
| `/admin/login` | Public | Admin login (email + password, then emailed OTP) |
| `/admin/forgot-password` | Public | Admin password reset (emailed code + new password) |
| `/admin` | Staff (admin or manager) | Dashboard — quick counts and links to each management area |
| `/admin/teams` | Staff (admin or manager) | Manage teams (incl. logo upload) and matches |
| `/admin/players` | Staff (admin or manager) | Manage players (incl. photo upload) and per-match stats |
| `/admin/users` | Admin only | Manage user accounts (create/deactivate/reactivate/delete) |
| `/admin/settings` | Staff (admin or manager) | Update own profile, change own password |

## 4. API reference

All endpoints are prefixed with `/api`. Endpoints marked **Admin** require an
`Authorization: Bearer <token>` header for a user whose role is `admin`;
endpoints marked **Staff** allow role `admin` or `manager`; endpoints marked
**Auth** require a valid token for any active (non-deactivated) user.

### Health

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/health` | Health check | Public |

### Auth (`/api/auth`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user account (always created with role `user`) | Public |
| POST | `/auth/login` | Log in with email + password, triggers an emailed OTP | Public |
| POST | `/auth/verify-code` | Verify the login OTP and receive a JWT | Public |
| POST | `/auth/forgot-password` | Request a password-reset code by email | Public |
| POST | `/auth/verify-forgot-password` | Verify the reset code and set a new password | Public |
| POST | `/auth/logout` | Log out (clears auth cookie) | Auth |
| PATCH | `/auth/change-password` | Request a code to confirm a password change | Auth |
| POST | `/auth/verify-change-password` | Verify the code and set the new password | Auth |
| GET | `/auth/me` | Get the current logged-in user's email/role/status | Auth |

### Users (`/api/users`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/users` | List all non-admin user accounts | Admin |
| POST | `/users` | Create a user account with role `user`, `manager`, or `admin` (auto-generates and emails a password) | Admin |
| DELETE | `/users/:id` | Delete a user account (admin accounts cannot be deleted) | Admin |
| PATCH | `/users/:id/deactivate` | Deactivate a user account | Admin |
| PATCH | `/users/:id/reactivate` | Reactivate a user account | Admin |
| PATCH | `/users/me` | Update the current user's own name/email | Auth |

### Teams (`/api/teams`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/teams` | List all teams | Public |
| GET | `/teams/:id` | Get a team, with its players and matches | Public |
| GET | `/teams/:id/stats` | Get a team's aggregated stats across all matches | Public |
| POST | `/teams` | Create a team | Staff |
| PUT | `/teams/:id` | Update a team | Staff |
| DELETE | `/teams/:id` | Delete a team (and its matches / player-match stats) | Staff |
| POST | `/teams/:id/logo` | Upload/replace a team's logo image | Staff |

### Players (`/api/players`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/players` | List players (optionally filter by `?team=`) | Public |
| GET | `/players/:id` | Get a player's profile | Public |
| GET | `/players/:id/stats` | Get a player's career totals + per-match/per-team breakdown | Public |
| POST | `/players` | Create a player | Staff |
| PUT | `/players/:id` | Update a player | Staff |
| DELETE | `/players/:id` | Delete a player (and their match stats) | Staff |
| POST | `/players/:id/assign-team` | Assign (or unassign) a player's current club | Staff |
| POST | `/players/:id/photo` | Upload/replace a player's photo | Staff |

### Matches (`/api/matches`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/matches` | List matches (optionally filter by `?team=`) | Public |
| GET | `/matches/:id` | Get a match, with all player stats recorded for it | Public |
| POST | `/matches` | Create a match for a team | Staff |
| PUT | `/matches/:id` | Update a match | Staff |
| DELETE | `/matches/:id` | Delete a match (and its player-match stats) | Staff |

### Player match stats (`/api/stats`)

| Method | Endpoint | Title | Auth |
|---|---|---|---|
| GET | `/stats` | List stat entries (optionally filter by `?player=`, `?match=`, `?team=`) | Public |
| POST | `/stats` | Create or update a player's stat line for a match (upsert by player+match) | Staff |
| DELETE | `/stats/:id` | Delete a stat entry | Staff |

## Notes

- Tackle success percentage is computed automatically (completed / attempted).
- Deleting a team also removes its matches and related player-match stat entries,
  and unlinks its players' `currentClub`.
- Deleting a player removes their player-match stat entries and unlinks them from their team.
- Uploaded images (team logos, player photos) accept `.jpg`, `.jpeg`, `.png`, `.webp`
  up to 5MB and are served statically from `/uploads/...`.
- The client stores the admin JWT in `localStorage`; a 401 response from any
  API call clears it and returns the admin to the login page.
