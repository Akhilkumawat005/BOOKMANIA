# 📚 MERN Stack Online Bookstore — BOOK MANIA

A full-stack e-commerce web application built using the **MERN stack** (MongoDB, Express, React, Node.js) featuring secure user registration/login authentication, interactive cart management, real-time catalog search, an Admin inventory portal, and database-driven order processing.

---

## 🚀 Features
* **User Authentication:** Secure registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) using encrypted passwords (`bcryptjs`) and session management via JSON Web Tokens (`jwt`).
* **Dynamic Catalog:** Fetches live book inventory asynchronously from MongoDB via RESTful API routes with star ratings, badges (`NEW`, `BESTSELLER`, `HOT`), original pricing, and discount prices.
* **Instant Search & Category Filters:** Real-time client-side filter by title, author, or tech domain across *Frontend, Backend, AI & ML, System Design, and Bestsellers*.
* **Shopping Cart & Checkout:** Interactive slide-over drawer with quantity controls, item removal, wishlist bookmarking, and real-time subtotal calculation.
* **Admin Inventory Portal:** Modal interface enabling store administrators to directly insert new book titles, prices, categories, and cover images into the database.
* **Order History:** Authenticated users can review past transactional records and order reference invoices tied directly to their MongoDB user ID.
* **Responsive UI:** Modern obsidian-dark theme built with React, CSS Flexbox/Grid, glassmorphism headers, and non-blocking `react-toastify` alerts.

---

## 🛠️ Tech Stack
* **Frontend:** React.js, Vite, Axios, React Toastify, Inline CSS3 (Flexbox & Grid)
* **Backend:** Node.js, Express.js Framework
* **Database:** MongoDB Community Server / MongoDB Compass, Mongoose ODM
* **Authentication:** JSON Web Tokens (`jsonwebtoken`), Bcrypt Password Hashing (`bcryptjs`), CORS (`cors`)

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