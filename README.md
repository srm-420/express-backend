# EventHive - Event Management API

Backend REST API for an event management and ticket booking system built with Node.js, Express, TypeScript, and PostgreSQL.

## Links

- Live URL: https://express-backend-r8fn.onrender.com
- GitHub Repo: https://github.com/srm-420/express-backend
- Interview Video: https://drive.google.com/file/d/1hkvxGRjFAsLvuko4dQ5yLz-UgKDOEbeo/view?fbclid=IwY2xjawV9Lv5leHRuA2FlbQIxMABwZG9mBWJyaWQRMXZSeUVHRnpFMFRGRHFIVVVzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfdri0TClNg9ex0ujnLNOh8Ts1f4qg5u3yGFFWJvwYCZOHXnP1kBiG26Dy0dc_aem_FrhTnMA93EG7EStrOttgsA


## Tech Stack

- Node.js & Express
- TypeScript
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`) & `bcrypt`

## Main Features

- **User Auth & Roles:** Supports `organizer` and `attendee` roles using JWT authentication.
- **Event Management:** Organizers can create, update, and delete their own events. Updating `total_seats` automatically updates `available_seats`. Events with `confirmed` bookings cannot be deleted.
- **Ticket Booking:** Attendees and organizers can book tickets (organizers cannot book their own events). Uses PostgreSQL transactions (`BEGIN`, `COMMIT`, `ROLLBACK`) so seat count and booking records stay in sync.
- **Cancel Booking:** Users can cancel their own bookings before the event date, which sets the status to `cancelled` and returns the seats to the event.

## Project Structure

```text
Assignment_2/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── en.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── booking/
│   │   └── event/
│   ├── utils/
│   │   ├── type/userType.ts
│   │   ├── AppError.ts
│   │   └── initdb.ts
│   ├── .env
│   ├── app.ts
│   └── server.ts
├── .env.example
├── package.json
└── tsconfig.json
```

## How to Run Locally

1. **Clone the repo and install dependencies:**
   ```bash
   git clone [https://github.com/your-username/Assignment_2.git](https://github.com/your-username/Assignment_2.git)
   cd Assignment_2
   npm install
   ```

2. Setup environment variables:
   Create a `.env` file inside the `src` folder (`src/.env`) following `.env.example`:
   env
   PORT=3000
   CONNECTION_STR=postgresql://postgres:password@localhost:5432/event_db
   JWT_SECRET=your_secret_key
   

3. Start the server:
   Tables (`users`, `events`, `bookings`) are created automatically when the server starts.
   bash
   # Development
   npm run dev

   # Production
   npm run build
   npm start
   

## API Documentation

Base URL: `http://localhost:3000/api/v1`

For protected routes, add the JWT token in the header:
text
Authorization: Bearer <your_token>


### Auth

- **`POST /auth/register`** (Public) - Register a new user (`attendee` or `organizer`)
  ```json
  {
    "name": "Rahim Ahmed",
    "email": "rahim@eventhive.com",
    "password": "securePassword123",
    "role": "attendee"
  }
  ```

- **`POST /auth/login`** (Public) - Login and get JWT token
  ```json
  {
    "email": "rahim@eventhive.com",
    "password": "securePassword123"
  }
  ```

### Events

- **`GET /events`** (Public) - Get all events
- **`GET /events/:id`** (Public) - Get single event by ID
- **`POST /events`** (Organizer) - Create a new event
  ```json
  {
    "title": "TypeScript Masterclass",
    "description": "Backend development with TypeScript and PostgreSQL.",
    "category": "Technology",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 100,
    "price": 1500.00
  }
  ```
- **`PATCH /events/:id`** (Organizer / Owner) - Update event details
- **`DELETE /events/:id`** (Organizer / Owner) - Delete event (blocked if confirmed bookings exist)

### Bookings

- **`POST /bookings`** (Attendee / Organizer) - Book tickets for an event
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
  Response (`201 Created`):
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```

- **`GET /bookings`** (Authenticated User) - Get logged-in user's bookings
  Response (`200 OK`):
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```

- **`PATCH /bookings/:id/cancel`** (Booking Owner) - Cancel a booking and restore seats
  Response (`200 OK`):
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
