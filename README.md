# Local BFSY backend — Consultation booking

Complete supporting service included with the reservation assignment. Students implement the React frontend; this backend is not their assessed implementation. Requires Node.js 20+ and npm. No database, Docker, API keys or paid services. Uses the same Express, Ajv and Swagger UI stack as the Request manager backend.

## Start

In this directory:

```sh
npm run setup
npm start
```

API: `http://127.0.0.1:3004`. Health: `/health`. Swagger UI: `/api-docs/`. OpenAPI: `/openapi.json`. Open the UI in your browser; use Authorize with the token returned by login (without the Bearer prefix). Both documentation routes are public. Start the React project in a second terminal. Stop the server with Ctrl+C. Set `PORT` to change the port and update the frontend API URL accordingly. Run only one server instance against the same data file.

`npm test` runs backend HTTP checks, including reservation conflicts, permissions and persistence. These do not replace students' frontend unit tests.

## Accounts and sessions

| Username | Password | Role |
|---|---|---|
| alice | demo-pass | editor |
| bob | demo-pass | editor |
| viewer | demo-pass | viewer |

POST `/auth/login` with `{ "username": "alice", "password": "demo-pass" }` returns `{token, expiresAt, user}`. `expiresAt` is Unix time in milliseconds, session lifetime is 15 minutes. Tokens are opaque bearer tokens, not JWT. Send `Authorization: Bearer TOKEN` on all endpoints except health, documentation and login. GET `/auth/me` returns `{id, username, name, role}`. POST `/auth/logout`, without a body, returns 204 and revokes the session.

Editors create bookings and update/cancel only their own. Viewer reads their seeded booking but cannot write. Slots show availability without exposing the booking owner or note. All three users can read slot details. Current identity and role come from the server, not the username entered into the form.

## Data contract

Slot: `{id, title, startsAt, endsAt, location, available}`. Times are ISO 8601 UTC strings. Slots are returned ordered by start time; past slots can remain present. The frontend must prevent booking a past slot. `available` indicates whether the slot has a booking; the server still validates availability when creating a booking.

Booking: `{id, slotId, userId, note, createdAt}`. `createdAt` is an ISO 8601 UTC string. Join `slotId` with the slot list/detail to display its title, time and location. IDs, owner and timestamps are assigned by the server. Note is at most 1000 characters; default is an empty string. Whitespace and an empty note are allowed.

| Method and path | Result |
|---|---|
| GET /health | 200 `{ok:true}`; public. |
| POST /auth/login | 200 `{token,expiresAt,user}`; public. |
| GET /auth/me | 200 verified profile. |
| POST /auth/logout | 204, session revoked. |
| GET /slots | 200 array of slots with availability. |
| GET /slots/{id} | 200 slot or 404. |
| GET /bookings | 200 array of current user's bookings. |
| POST /bookings | Editor: JSON `{slotId,note?}` → 201 booking. Future, unoccupied slot required. |
| GET /bookings/{id} | 200 own booking; foreign/missing booking gives identical 404. |
| PATCH /bookings/{id} | Editor/owner: JSON `{note}` → 200 updated booking. |
| DELETE /bookings/{id} | Editor/owner: 204, booking removed and slot available again. |

All JSON body endpoints require `Content-Type: application/json`. Unknown body fields and all query parameters are rejected. Moving a booking is unsupported: cancel it and book another slot. Slots are preloaded and cannot be managed through the API. Booking the same slot twice, including concurrent requests to this single server process, yields one success and one conflict.

## Errors

Response body: `{errorCode}`.

| HTTP | errorCode | Meaning |
|---|---|---|
| 400 | INVALID_INPUT | Invalid JSON, unexpected fields, query parameters, missing/invalid input. |
| 401 | INVALID_CREDENTIALS | Wrong login credentials. |
| 401 | UNAUTHENTICATED | Missing, expired or revoked session. |
| 403 | FORBIDDEN | Viewer attempted a write; keep the user logged in. |
| 404 | NOT_FOUND | Missing resource or foreign booking. |
| 409 | SLOT_UNAVAILABLE | Another booking occupies the slot. Refresh availability and let the user choose again. |
| 409 | SLOT_IN_PAST | Slot has already started. |
| 413 | PAYLOAD_TOO_LARGE | JSON body exceeds 8 KiB. |
| 415 | UNSUPPORTED_MEDIA_TYPE | Expected application/json. |
| 500 | INTERNAL_ERROR | Unexpected failure; do not assume a write succeeded. |

The frontend handles 401 by clearing the session and user data. 403 is an authorization error and does not log the user out. A stale availability display can legitimately result in 409.

## Storage and reset

On a clean start, 16 half-hour slots are generated over the next four days, each day starting at 10:00 UTC. There are four consultation topics and both online and room locations. Six slots contain sample bookings: s1/s9 for Alice, s2/s10 for Bob, s3/s11 for viewer. Notes include both populated and empty examples; the remaining 10 slots are free. Fixtures load automatically when no runtime file exists; existing data is never overwritten. Changes are stored atomically in `data/runtime/state.json` and survive restart; sessions are in memory and are lost on restart. Data is fictional.

For fresh future slots, stop the server and delete only this backend's `data/runtime/state.json`, then restart. This resets all exercise bookings. Source files and other projects need no changes.

CORS permits browser frontends on localhost/127.0.0.1/::1, with `Content-Type` and `Authorization` headers. The service listens only on 127.0.0.1. There are no deliberate delay or failure simulation switches; simulate HTTP failures and late responses in frontend unit tests using an API mock.

## Code structure

The service follows the same layout as `backend-requests`:

- `src/api/endpoints`: one endpoint class per operation, registering its middleware and controller.
- `src/api/validation`: one validation schema object per operation, checked by Ajv.
- `src/controller`: separate controller classes that map ABL results to HTTP responses.
- `src/abl`: separate application operation classes; authentication, role and ownership rules also apply when called without HTTP.
- `src/dao`: users, sessions, slots, bookings and the shared file store.
- `src/documentation/operations`: separate OpenAPI descriptions, composed in `src/documentation/openapi.js`.
- `src/composition.js`: dependency construction and connections.
- `server.js`: server startup only.

Booking uniqueness is checked synchronously with its write in the booking DAO. Storage is designed for one local server process, not multiple writers. Failed file writes leave the in-memory booking state unchanged.
