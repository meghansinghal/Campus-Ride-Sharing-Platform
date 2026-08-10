# Campus Ride Sharing Platform

A full-stack campus ride-sharing platform that connects students looking to **offer or book rides**, making daily campus commuting more convenient, affordable, and collaborative.

The platform allows users to create accounts, post rides, discover available rides, book seats, manage their profiles, and track their bookings through a modern web interface.

---

## Features

### Authentication & User Management
- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- Protected API routes
- User profile viewing and editing
- University email-based accounts

### Ride Management
- Create and publish rides
- Browse available rides
- View detailed ride information
- Specify:
  - Starting location
  - Destination
  - Departure time
  - Vehicle type
  - Available seats
  - Additional notes
- View rides posted by the logged-in driver
- Cancel rides
- Automatically cancel associated bookings when a ride is cancelled

### Ride Booking
- Book available rides
- Select the number of seats required
- Prevent booking your own ride
- Prevent duplicate bookings
- Validate seat availability
- Automatically update available seats
- Transaction-based booking to prevent overbooking
- View previously booked rides

---

## Development Team

- [@meghansinghal](https://github.com/meghansinghal) - Scrum Master
- [@pes1ug23cs369-ui](https://github.com/pes1ug23cs369-ui) - Developer Team
- [@Mrunmayi019](https://github.com/Mrunmayi019) - Developer Team
- [@Krupa-2004-Jadhav](https://github.com/Krupa-2004-Jadhav) - Developer Team

---

## Tech Stack

- Frontend: Next.js 14, React 18, Tailwind CSS, JavaScript

- Backend: Node.js, Express.js, REST API, JWT Authentication

- Database: MySQL

- Testing: Jest, Supertest, React Testing Library

- DevOps & Tooling: Git & GitHub, GitHub Actions, npm

---

## Architecture

The application follows a client-server architecture:

```text
┌──────────────────────────┐
│       Next.js Frontend   │
│                          │
│  React UI + Tailwind CSS │
└────────────┬─────────────┘
             │
             │ REST API
             ▼
┌──────────────────────────┐
│     Express.js Backend   │
│                          │
│ Routes → Controllers     │
│        → Middleware      │
│        → Sequelize ORM   │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│        MySQL Database    │
│                          │
│ Users │ Rides │ Bookings │
└──────────────────────────┘

```

# Project Status

This project was developed as a full-stack software engineering project and includes a functional frontend, REST API backend, database integration, authentication, ride management, booking workflows, and automated testing.
