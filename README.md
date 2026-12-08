# My Full Stack Project

A React + Express + MongoDB application with authentication, profile management, product catalog, shopping cart and order processing.

## Requirements
- Node.js 20.19+ (recommended)
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env` and set `MONGO_URI` and a long, private `JWT_SECRET`. Keep `.env` private; it is excluded from the project archive.

Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Features
- Register and log in with hashed passwords and JWT authentication
- Edit profile information and change password
- Create, search, filter, sort and view products
- Add products to a user-specific cart; update quantities and remove items
- Checkout with customer and delivery details
- Persist orders, display confirmation, history and current order status
- Responsive shopping cart product cards with images, category, price, quantity controls and remove action

## Main API routes
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/change-password` | Change password (JWT) |
| GET/PUT | `/api/profile` | Read/update profile (JWT) |
| GET/POST | `/api/products` | List/create products (JWT) |
| GET/PUT/DELETE | `/api/products/:id` | Product details/update/delete (JWT) |
| GET/POST | `/api/cart` | Read/add cart items (JWT) |
| PATCH/DELETE | `/api/cart/:productId` | Update/remove cart item (JWT) |
| GET/POST | `/api/orders` | Order history/place order (JWT) |
| GET | `/api/orders/:id` | Order confirmation/status (JWT) |

## Notes
- The API uses JWT bearer tokens. Logout is performed client-side by clearing the stored token and user session.
- Products are currently scoped to the account that created them. Cart and order data are scoped to the signed-in user.
- Order items retain a product name and price snapshot so order history remains meaningful if a product is later edited.
- Configure a production-grade secret and HTTPS before deploying. Do not commit `.env` or real credentials.
