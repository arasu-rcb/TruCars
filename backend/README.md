# TruCars Backend

Clean MVC Express backend for the TruCars platform.

## Core Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JWT authentication
- Role-based access (`user`, `admin`)
- Multer + Cloudinary with local upload fallback
- Express Validator
- Helmet, CORS, rate limiting, bcrypt

## Main Modules

- Authentication and profile management
- Car inventory management
- Buy car orders
- Sell request approval workflow
- Reviews/testimonials approval workflow
- Contact enquiries with email notifications
- Admin dashboard stats
- Notifications and admin logs
- Soft delete across core collections

## Required Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/trucars
JWT_SECRET=replace_with_a_long_secret
JWT_EXPIRE=7d
CLIENT_URLS=http://localhost:5173,http://localhost:5174
FRONTEND_RESET_URL=http://localhost:5173/reset-password

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
EMAIL_FROM=TruCars <no-reply@trucars.com>
ADMIN_EMAIL=admin@trucars.com

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=trucars

RATE_LIMIT_MAX=300
MAX_FILE_SIZE=5242880
NODE_ENV=development
```

If Cloudinary variables are omitted, uploads are stored in `backend/uploads/`.

## Run

```bash
cd backend
npm install
npm run dev
```

## Important Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/change-password`

### Users

- `PUT /api/users/profile`
- `GET /api/users`
- `PUT /api/users/:id`
- `PATCH /api/users/:id/block`
- `PATCH /api/users/:id/reset-password`
- `DELETE /api/users/:id`

### Cars

- `GET /api/cars`
- `GET /api/cars/:id`
- `POST /api/cars`
- `PUT /api/cars/:id`
- `DELETE /api/cars/:id`

### Orders

- `POST /api/orders`
- `GET /api/orders/my`
- `GET /api/orders`
- `PATCH /api/orders/:id/status`

### Sell Requests

- `POST /api/sell-requests`
- `GET /api/sell-requests/my`
- `GET /api/sell-requests`
- `PUT /api/sell-requests/:id/status`

Compatibility aliases:

- `/api/listings`

### Reviews

- `POST /api/reviews`
- `GET /api/reviews`
- `GET /api/reviews/admin`
- `PUT /api/reviews/:id`
- `PUT /api/reviews/:id/status`

Compatibility aliases:

- `/api/testimonials`

### Enquiries

- `POST /api/contacts`
- `GET /api/contacts`
- `PUT /api/contacts/:id/reply`
- `PUT /api/contacts/:id/status`

Compatibility aliases:

- `/api/enquiries`

### Admin

- `GET /api/admin/dashboard`

### Notifications

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

## Response Shape

```json
{
  "success": true,
  "message": "Human readable status",
  "data": {},
  "error": null
}
```
