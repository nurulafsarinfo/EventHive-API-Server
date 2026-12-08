# EventHive — Event & Ticket Booking API

A modular backend API for managing community events, ticket reservations, seat availability, and organizer permissions.

> **Assignment note:** This documentation follows the EventHive Assignment 2 API specification. Keep endpoint paths, HTTP methods, request keys (`snake_case`), access rules, and response structures exactly aligned with the assignment.

## Project Overview

EventHive provides:

- User registration and login with JWT authentication
- Public event listing, searching, and event details
- Organizer-only event creation, editing, and deletion
- Ticket booking with availability and price calculation
- Personal booking history and booking cancellation
- Role-based authorization for `attendee` and `organizer`

### Technology Stack

- Node.js LTS (22.x or 24.x)
- TypeScript (`strict: true`)
- Express.js 5.x
- PostgreSQL with the native `pg` Pool driver (no ORM)
- Parameterized SQL queries
- `bcrypt` for password hashing
- `jsonwebtoken` for JWT authentication
- Zod (optional) for request validation
- Centralized error handling with a custom `AppError`

### Architecture

The application follows a feature-based layered structure:

`Route → Controller → Service → Repository`

```text
EventHive/
├── README.md
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── src/
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    │
    ├── error/
    │   └── app_error.ts
    │
    ├── middleware/
    │   ├── auth.ts
    │   ├── global_error_handler.ts
    │   ├── index.ts
    │   └── validate_request.ts
    │
    ├── modules/
    │   ├── booking/
    │   │   ├── booking.controller.ts
    │   │   ├── booking.repository.ts
    │   │   ├── booking.route.ts
    │   │   ├── booking.service.ts
    │   │   └── booking.validation.ts
    │   │
    │   ├── events/
    │   │   ├── event.controller.ts
    │   │   ├── event.repository.ts
    │   │   ├── event.route.ts
    │   │   ├── event.service.ts
    │   │   └── event.validation.ts
    │   │
    │   └── users/
    │       ├── user.controller.ts
    │       ├── user.interface.ts
    │       ├── user.repository.ts
    │       ├── user.route.ts
    │       ├── user.service.ts
    │       └── user.validation.ts
    │
    ├── utils/
    │   ├── sendResponse.ts
    │   └── types.ts
    │
    ├── app.ts
    └── server.ts
```


## Live Deployment

**Live API URL:** `ADD_YOUR_DEPLOYED_API_URL_HERE`

Example base URL format:

```text
https://your-deployed-app.example.com
```

API base path:

```text
/api/v1
```

Replace the placeholder above with your actual deployment URL before submitting.

## Technical Interview Video

**Interview video:** `ADD_YOUR_PUBLIC_INTERVIEW_VIDEO_LINK_HERE`

Upload your recording to Google Drive with “Anyone with the link” access or to YouTube as an Unlisted video. Replace the placeholder with the accessible video URL.

## Installation & Setup

### Prerequisites

Install the following:

- Node.js LTS (22.x or 24.x)
- npm
- PostgreSQL database (local or hosted, for example Neon)
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_PROJECT_DIRECTORY
```

Replace the repository URL and directory name with your actual project values.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root. Use the example below as a reference.

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Do not commit `.env` or real credentials to Git. Keep `.env.example` in the repository with placeholder values only.

### 4. Set up the database

Create the PostgreSQL database and execute your project's schema/migration SQL to create the required tables:

- `users`
- `events`
- `bookings`

The schema should include the assignment's primary keys, foreign keys, unique constraints, required fields, checks, and timestamps. Make sure `updated_at` is refreshed whenever an event or booking is updated.

### 5. Run the application

Use the scripts defined in your `package.json`. Common examples are:

```bash
npm run dev
```

For a production build, if your project has the corresponding scripts:

```bash
npm run build
npm start
```

If your script names differ, use the names configured in your `package.json`.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | Port on which the Express server listens |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Yes | Token lifetime, such as `7d` |

A matching `.env.example` file should be committed:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

## Authentication & Authorization

For protected endpoints, send the JWT in the `Authorization` header. Both formats are supported by the assignment:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

or

```http
Authorization: YOUR_JWT_TOKEN
```

The JWT payload contains:

```json
{
  "id": 1,
  "role": "attendee"
}
```

The authenticated user's ID must be taken from `req.user.id`, not from the request body.

### Roles

- **Public:** No token required.
- **Attendee:** Can register/login, browse events, book tickets, view own bookings, and cancel own bookings.
- **Organizer:** Has attendee permissions, but cannot book their own events. Can create, update, and delete only their own events.

## API Documentation

All API paths below are relative to `/api/v1`.

### Standard Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Validation message"
    }
  ]
}
```

The `errors` array is optional for business-rule errors. Do not expose stack traces or raw SQL/database errors.

### Endpoint Summary

| # | Method | Endpoint | Access | Purpose |
|---|---|---|---|---|
| 1 | `POST` | `/auth/signup` | Public | Register a user |
| 2 | `POST` | `/auth/login` | Public | Log in and receive a JWT |
| 3 | `POST` | `/events` | Organizer | Create an event |
| 4 | `GET` | `/events` | Public | List/search events |
| 5 | `GET` | `/events/:id` | Public | Get event details |
| 6 | `PATCH` | `/events/:id` | Event owner, organizer | Update an event |
| 7 | `DELETE` | `/events/:id` | Event owner, organizer | Delete an event if it has no confirmed bookings |
| 8 | `POST` | `/bookings` | Authenticated user | Book tickets |
| 9 | `GET` | `/bookings` | Authenticated user | Retrieve own bookings |
| 10 | `PATCH` | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

---

### 1. User Registration

**`POST /api/v1/auth/signup`**

Access: Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Accepted roles: `attendee`, `organizer`.

Success: **201 Created**

Message: `User registered successfully`

The response contains the new user's `id`, `name`, `email`, `role`, `created_at`, and `updated_at`. The password/hash must never be returned.

Errors:

- `400` — Validation failure
- `409` — Email already registered

### 2. User Login

**`POST /api/v1/auth/login`**

Access: Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success: **200 OK**

Message: `Login successful`

Response data:

```json
{
  "token": "YOUR_JWT_TOKEN",
  "user": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer"
  }
}
```

Errors:

- `400` — Validation failure
- `401` — Invalid email or password (use the same message for both)

### 3. Create Event

**`POST /api/v1/events`**

Access: Authenticated organizer

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

Success: **201 Created**

Message: `Event created successfully`

The returned event includes `available_seats`, initialized to `total_seats`, and `organizer_id` from the authenticated user's JWT.

Errors:

- `400` — Validation failure
- `401` — Missing/invalid token
- `403` — User is not an organizer

### 4. Get All Events (Optional Search)

**`GET /api/v1/events`**

Access: Public

Optional query parameter:

- `search` — Case-insensitive partial search (`ILIKE`) against event `title` or `description`.

Example:

```http
GET /api/v1/events?search=TypeScript
```

Without `search`, return all events ordered by `created_at` descending.

Success: **200 OK**

Message: `Events retrieved successfully`

`data` is an array of event objects. If no events match, return `data: []`.

### 5. Get Single Event

**`GET /api/v1/events/:id`**

Access: Public

Example:

```http
GET /api/v1/events/1
```

Success: **200 OK**

Message: `Event retrieved successfully`

The response contains the event fields and a nested organizer object:

```json
{
  "organizer": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com"
  }
}
```

Errors:

- `400` — Invalid ID
- `404` — Event not found

### 6. Update Event

**`PATCH /api/v1/events/:id`**

Access: Authenticated organizer who owns the event

Updatable fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

At least one field is required. Only fields provided in the request should be updated.

Example request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Seat adjustment rule:

- Count tickets in bookings with `status = "confirmed"`.
- If `total_seats` changes, set `available_seats = new_total_seats - confirmed_tickets_sold`.
- Reject with `400` if the new total is below the number of confirmed tickets.
- If `total_seats` is not provided, leave `available_seats` unchanged.
- A price change affects future bookings only; existing booking totals remain unchanged.

Success: **200 OK**

Message: `Event updated successfully`

Errors:

- `400` — Validation failure, empty body, or total seats below sold tickets
- `401` — Missing/invalid token
- `403` — Not the event owner
- `404` — Event not found

### 7. Delete Event

**`DELETE /api/v1/events/:id`**

Access: Authenticated organizer who owns the event

Business rule: If the event has any bookings with `status = "confirmed"`, deletion must be blocked to preserve booking history. If no confirmed bookings exist, delete the event; remaining cancelled bookings are removed through the database cascade rule.

Success: **200 OK**

Message: `Event deleted successfully`

Response data:

```json
null
```

Errors:

- `400` — Event has confirmed bookings
- `401` — Missing/invalid token
- `403` — Not the event owner
- `404` — Event not found

### 8. Book Event Tickets

**`POST /api/v1/bookings`**

Access: Authenticated attendee or organizer

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules:

1. The event must exist.
2. An organizer cannot book their own event.
3. The event date must not have passed.
4. Available seats must be greater than or equal to `tickets_booked`.
5. `total_price` is calculated as `event.price * tickets_booked`.
6. Decrease `available_seats` and create the booking with `status = "confirmed"`.

Success: **201 Created**

Message: `Tickets booked successfully`

The response includes the booking's `id`, `event_id`, `attendee_id`, `tickets_booked`, `total_price`, `status`, `created_at`, and `updated_at`.

Errors:

- `400` — Validation failure, insufficient seats, or event already passed
- `401` — Missing/invalid token
- `403` — Organizer attempting to book their own event
- `404` — Event not found

### 9. Get User Bookings

**`GET /api/v1/bookings`**

Access: Any authenticated user

Returns only bookings belonging to `req.user.id`, ordered newest first.

Success: **200 OK**

Message: `Bookings retrieved successfully`

Each item contains booking fields and a nested event object with:

```json
{
  "event": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub"
  }
}
```

An empty history returns `data: []`.

Errors:

- `401` — Missing/invalid token

### 10. Cancel Booking

**`PATCH /api/v1/bookings/:id/cancel`**

Access: Any authenticated user who owns the booking

Business rules:

1. Booking must exist; otherwise `404`.
2. The booking's `attendee_id` must match `req.user.id`; otherwise `403`.
3. A booking already cancelled returns `409`.
4. Cancellation is not allowed after the event has started; return `400`.
5. Set booking status to `cancelled` and return its `tickets_booked` to the event's `available_seats`.

Success: **200 OK**

Message: `Booking cancelled successfully`

The response contains the updated booking, including `status = "cancelled"` and the refreshed `updated_at`.

Errors:

- `400` — Invalid ID or event already started
- `401` — Missing/invalid token
- `403` — Booking belongs to another user
- `404` — Booking not found
- `409` — Booking already cancelled

## HTTP Status Code Reference

| Code | Meaning / Typical use |
|---|---|
| `200` | Successful GET, PATCH, or DELETE |
| `201` | Successful resource creation |
| `400` | Validation or business-rule failure |
| `401` | Missing, expired, malformed, or invalid JWT |
| `403` | Valid token but insufficient role/ownership permission |
| `404` | Requested event, booking, or user not found |
| `409` | Duplicate email or conflicting state, such as cancelling an already cancelled booking |
| `500` | Unexpected server/database error |

## Security & Data Integrity Notes

- Hash passwords with bcrypt using a salt round count between 8 and 12.
- Never return password hashes.
- Sign and verify JWTs using `JWT_SECRET`; payload contains `id` and `role`.
- Use parameterized SQL for every user-controlled database value.
- Do not trust `organizer_id` or `attendee_id` from request bodies; use the authenticated user ID.
- Enforce database constraints such as `NOT NULL`, `UNIQUE`, `CHECK`, and foreign keys.
- Keep event seat counts within valid bounds.
- Use database transactions for booking/cancellation operations that modify both booking records and event seat inventory.

## Assignment Interview Topics

The assignment asks you to select **any two** topics and explain them in your interview video:

1. JWT authentication flow and secure verification in Express middleware
2. Role-based authorization (RBAC) for organizer and attendee access
3. SQL injection and parameterized queries in `pg`
4. PostgreSQL connection pooling with `pg.Pool`
5. Centralized error handling with Express error middleware

Follow the assignment's recording requirements and add the public video link near the top of this README.

## Submission Checklist

- [ ] Add the actual live deployment URL.
- [ ] Add the public interview video URL.
- [ ] Add and commit `.env.example` with placeholder values only.
- [ ] Confirm `.env` is excluded from Git.
- [ ] Confirm all 10 endpoint paths, methods, access rules, request keys, and response structures match the assignment.
- [ ] Confirm deployed API is reachable and database connection works.
