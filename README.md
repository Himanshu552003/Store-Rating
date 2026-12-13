# Store Rating Platform

A full stack web application where users can rate stores (1 to 5). There is a single login for all users, and each role (Admin, Normal User, Store Owner) gets different features after logging in.

## Screenshots

### Login
![Login page](docs/screenshots/login.png)

### Admin Dashboard
![Admin dashboard](docs/screenshots/admin-dashboard.png)

### Admin - Users (filters and sorting)
![Admin users list](docs/screenshots/admin-users.png)

### Admin - User Details
![Admin user details](docs/screenshots/admin-user-details.png)

### Admin - Stores with ratings
![Admin stores list](docs/screenshots/admin-stores.png)

### Admin - Add Store
![Add store form](docs/screenshots/admin-add-store.png)

### Normal User - Rate Stores
![User store list with ratings](docs/screenshots/user-stores.png)

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL with Prisma ORM
- **Frontend:** React.js (Vite), React Router, Axios
- **Auth:** JWT + bcrypt
- **Validation:** Zod (backend) and custom validators (frontend)
- **File upload:** Multer (profile pictures)

## Features

### System Administrator
- Dashboard with total users, total stores and total ratings
- Add new users (Admin / Normal User / Store Owner)
- Add new stores and assign a store owner
- View, filter (name, email, address, role) and sort users
- View, filter (name, email, address) and sort stores with their rating
- View user details (rating is shown for store owners)

### Normal User
- Sign up and log in
- View all stores, search by name and address, sort
- See overall rating and their own submitted rating
- Submit or modify a rating (1 to 5)
- Change password

### Store Owner
- Dashboard with store average rating and total ratings
- List of users who rated the store (sortable)
- Change password

### Common (all roles)
- Profile menu in the navbar showing the profile picture, or the first letter of the name when there is no picture
- Edit profile: update name and address, upload / change / remove profile picture (JPG, PNG, WEBP or GIF, max 2 MB)
- Change password and logout from the profile menu
- Dark theme by default with a light / dark toggle in the navbar (choice is saved in the browser)

### Form Validations
| Field | Rule |
|---|---|
| Name (users) | 20 to 60 characters |
| Store name | required, max 60 characters |
| Address | max 400 characters |
| Password | 8 to 16 characters, at least 1 uppercase letter and 1 special character |
| Email | standard email format |

Validations are done on both frontend and backend.

## Project Structure

```
.
├── backend
│   ├── prisma
│   │   ├── migrations/        # SQL migrations
│   │   ├── schema.prisma      # database schema
│   │   └── seed.js            # demo data
│   ├── uploads/               # profile pictures (created at runtime, not in git)
│   └── src
│       ├── config/            # prisma client
│       ├── controllers/       # request handlers
│       ├── middleware/        # auth, validation, file upload, error handler
│       ├── routes/            # express routes
│       ├── utils/             # helpers
│       ├── validators/        # zod schemas
│       ├── app.js
│       └── index.js
└── frontend
    └── src
        ├── api/               # axios instance and api calls
        ├── components/        # reusable components (table, filters, stars...)
        ├── context/           # auth and theme context
        ├── hooks/
        ├── pages/             # admin, user, owner pages
        └── utils/             # validation, constants
```

## Database Schema

- **users** - id, name, email (unique), password (hashed), address, role (ADMIN / USER / STORE_OWNER), avatar (optional image path), timestamps
- **stores** - id, name, email (unique), address, owner_id (FK to users, unique), timestamps
- **ratings** - id, value (1-5, check constraint), user_id (FK), store_id (FK), timestamps
  - unique (user_id, store_id) so a user can rate a store only once and can update it later

Average ratings are calculated from the ratings table instead of being stored, so they are always correct.

## Getting Started

### Prerequisites
- Node.js 18 or above
- MySQL 8.0.16 or above

### 1. Create the database

```sql
CREATE DATABASE store_rating_db;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # update DATABASE_URL with your MySQL password and set JWT_SECRET
npx prisma migrate deploy   # create tables
npx prisma generate
npm run db:seed             # demo data
npm run dev                 # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

### Demo accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@storerating.com | Admin@123 |
| Store Owner | priyanka.owner@storerating.com | Owner@123 |
| Normal User | aniket@example.com | User@123 |

## API Endpoints

All endpoints are prefixed with `/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /auth/signup | Public | Register as normal user |
| POST | /auth/login | Public | Login (all roles) |
| GET | /auth/me | Logged in | Current user |
| PUT | /auth/profile | Logged in | Update name and address |
| PUT | /auth/password | Logged in | Change password |
| POST | /auth/avatar | Logged in | Upload profile picture (multipart, field `avatar`) |
| DELETE | /auth/avatar | Logged in | Remove profile picture |
| GET | /admin/stats | Admin | Dashboard counts |
| GET | /admin/users | Admin | List users (filters + sorting) |
| GET | /admin/users/:id | Admin | User details |
| POST | /admin/users | Admin | Add user |
| GET | /admin/stores | Admin | List stores with rating |
| POST | /admin/stores | Admin | Add store |
| GET | /admin/store-owners/available | Admin | Store owners without a store |
| GET | /stores | User | List stores with overall and own rating |
| PUT | /stores/:id/rating | User | Submit / update rating |
| GET | /owner/dashboard | Store Owner | Store rating and list of raters |

List endpoints support `sortBy` and `order` (`asc` / `desc`) query params along with the filters.

Uploaded profile pictures are served from `/uploads/avatars/<file>`.
