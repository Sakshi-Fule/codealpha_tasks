# 🛒 E-Commerce Store

A full-stack E-Commerce web application built using Node.js, Express.js, EJS, MySQL, HTML, CSS and JavaScript.

## 📌 Project Overview

This project is an online shopping website where customers can browse products, view product details, add products to their cart, place orders and manage their account.

The project also includes an Admin Panel for managing products, customers and orders.

## ✨ Features

### 👤 Customer Features

- User Registration
- User Login and Logout
- Browse Products
- Search Products
- View Product Details
- Add Products to Cart
- Update Cart Quantity
- Remove Products from Cart
- Checkout
- Place Orders
- View Order Success Page

### 🔐 Admin Features

- Admin Login
- Admin Dashboard
- Product Management
- Add Products
- Edit Products
- Delete Products
- Product Search
- Customer Management
- View Customer Details
- Order Management
- View Order Details
- Update Order Status
- Admin Logout

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- EJS
- MySQL
- MySQL2
- Express Session
- Multer
- Font Awesome

## 📂 Project Structure

```text
ecommerce-store-node/
│
├── config/
│   ├── db.js
│   └── multer.js
│
├── database/
│   └── ecommerce_db.sql
│
├── public/
│   ├── css/
│   ├── images/
│   └── uploads/
│
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── adminRoutes.js
│
├── views/
│   ├── admin/
│   └── ...
│
├── .env
├── .gitignore
├── app.js
├── package.json
└── README.md

```

## ⚙️ Requirements

Before running the project, install:

- Node.js
- MySQL
- XAMPP or another MySQL server
- VS Code

## 🚀 Installation
1. Clone the repository
git clone YOUR_GITHUB_REPOSITORY_URL
2. Open the project
cd ecommerce-store-node
3. Install dependencies
npm install
4. Setup the Database

Create a MySQL database named:

ecommerce_db

Import the SQL file located at:

database/ecommerce_db.sql
5. Configure Environment Variables

Create a .env file in the project root:

DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=ecommerce_db
DB_PORT=3306


SESSION_SECRET=your_session_secret


ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_admin_password

Do not upload the .env file to GitHub.

6. Start the Application
node app.js

The application will run at:

http://localhost:3000

## 🔑 Admin Panel

Admin panel:

http://localhost:3000/admin/login

Admin credentials are stored securely in the .env file and should not be shared publicly.

## 🗄️ Database

The project uses MySQL for storing:

- Users
- Products
- Orders
- Order Items
- Cart-related data

The database setup file is available in:

database/ecommerce_db.sql

## 🔒 Security

Sensitive configuration such as:

- Database credentials
- Session secret
- Admin username
- Admin password

are stored in `.env` and excluded from GitHub using `.gitignore`.

## 👩‍💻 Project

Developed as part of an internship project.

---

⭐ Thank you for checking out this project!