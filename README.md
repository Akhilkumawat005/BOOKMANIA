# 📚 MERN Stack Online Bookstore — BOOK MANIA

A full-stack e-commerce web application built using the MERN stack (MongoDB, Express, React, Node.js) featuring secure user authentication, interactive dynamic cart management, real-time catalog search, and order processing.

---

## 🚀 Features
* **User Authentication:** Secure registration and login using encrypted passwords (`bcryptjs`) and JSON Web Tokens (JWT).
* **Dynamic Catalog:** Fetches live book inventory from a MongoDB database via asynchronous REST API endpoints with ratings, badges, and discount pricing.
* **Instant Search & Category Filters:** Real-time search by title or author, with category filtering across *Frontend, Backend, AI & ML, System Design, and Bestsellers*.
* **Shopping Cart & Checkout:** Real-time cart calculations inside an interactive slide-over drawer, wishlist toggling, and server-side validated order transactions.
* **Admin Inventory Portal:** Add new books directly from the web interface to update the live MongoDB database collection.
* **Order History:** Authenticated users can view their permanent invoice records.
* **Responsive UI:** Modern dark-themed React interface powered by Vite and `react-toastify` popups.

---

## 🛠️ Tech Stack
* **Frontend:** React.js, Vite, Axios, React Toastify
* **Backend:** Node.js, Express.js
* **Database:** MongoDB, Mongoose
* **Authentication:** JSON Web Tokens (JWT), Bcrypt.js

---

## 📁 Project Structure

```text
mern-bookstore/
├── backend/
│   ├── models/          # Mongoose Schemas (Book.js, User.js, Order.js)
│   ├── .env.example     # Environment variables template
│   ├── .gitignore       # Backend ignored files
│   ├── package.json
│   └── server.js        # Express application entry point
│
└── frontend/
    ├── src/
    │   ├── App.jsx      # Main application component & state
    │   ├── index.css    # Global dark mode styling
    │   └── main.jsx     # Vite DOM entry point
    ├── .gitignore       # Frontend ignored files
    ├── package.json
    └── vite.config.js