# MY FULL STACK PROJECT – PART A

A Full Stack Web Application built using React.js, Node.js, Express.js, and MongoDB.

## 📌 Project Overview

This project is a full-stack web application designed to provide users with an interactive platform for browsing products, managing shopping carts, placing orders, and maintaining their profiles.

The application consists of a React-based frontend and a Node.js/Express backend that handles API requests, authentication, product management, cart operations, and order processing.

## 🎯 Objectives

- Develop a responsive and user-friendly web application.
- Implement secure user registration and login.
- Provide product browsing and product detail pages.
- Enable users to add and remove products from their shopping cart.
- Implement an order checkout and order management system.
- Provide profile management functionality.
- Integrate frontend and backend using REST APIs.
- Store application data in MongoDB.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server and build tool |
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
PART-A_MY_FULL_STACK_PROJECT/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── AddProduct.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Product.jsx
│   │   │   ├── Productdetail.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── PROJECT_REVIEW.md
└── README.md
```

## ✨ Key Features

### 1. User Authentication
- User registration.
- User login.
- Authentication and authorization.

### 2. Product Management
- Display available products.
- View individual product details.
- Add new products.
- Manage product information.

### 3. Shopping Cart
- Add products to the cart.
- View cart items.
- Update and manage cart contents.

### 4. Checkout
- Proceed with checkout.
- Manage order information.
- Place orders.

### 5. Order Management
- View customer orders.
- Retrieve order information.
- Manage order records.

### 6. User Profile
- View user profile.
- Manage personal information.

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/Keerthana0113/MY_FULLSTAC_PROJECT_PART-A.git
```

### Step 2: Navigate to the Project

```bash
cd MY_FULLSTAC_PROJECT_PART-A
```

### Step 3: Setup Frontend

```bash
cd client
npm install
npm run dev
```

### Step 4: Setup Backend

Open another terminal:

```bash
cd server
npm install
```

Configure your environment variables and database connection before starting the backend.

Create a `.env` file inside the server folder with the variable names expected by your backend code. Do not upload actual credentials to GitHub.

Start the backend using:

```bash
npm start
```

If your `package.json` uses a different start script, use the configured script instead.

## 🔐 Security Considerations

- Keep database credentials in environment variables.
- Never expose secret API keys.
- Use authentication middleware for protected routes.
- Validate user inputs on the backend.
- Avoid committing `.env` files to GitHub.

## 🚀 Future Enhancements

- Online payment gateway integration.
- Advanced product search and filtering.
- Product ratings and reviews.
- Admin dashboard enhancements.
- Improved order tracking.
- Email notifications.
- Enhanced security and role-based access control.

## 👩‍💻 Development

This project was developed as part of a full-stack application development project, focusing on frontend and backend integration, database connectivity, REST API development, and practical implementation of web technologies.

## 📌 Repository

GitHub: https://github.com/Keerthana0113/MY_FULLSTAC_PROJECT_PART-A

---

**Project:** MY FULL STACK PROJECT – PART A

**Technologies:** React.js | Node.js | Express.js | MongoDB

**Version Control:** Git & GitHub
