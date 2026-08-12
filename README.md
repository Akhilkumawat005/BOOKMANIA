# 📚 BOOKMANIA - Full-Stack Engineering & Tech Bookstore

BOOKMANIA is a modern, responsive web application built using the MERN stack (MongoDB, Express.js, React, Node.js) and styled with Tailwind CSS. The platform enables users to explore tech books, manage their cart, place orders, and manage books through an administrative workflow.

---

## 🚀 Live Links

- **Frontend Application (Vercel):** https://bookmania-nine.vercel.app/
- **Backend API (Render):** [https://bookmania-yesl.onrender.com](https://bookmania-yesl.onrender.com)

---

## ✨ Features

- **User Authentication:** Secure registration and login using JSON Web Tokens (JWT) and hashed passwords.
- **Dynamic Catalog:** Browse books by tech categories (System Architecture, AI/ML, Web Dev) with live database integration.
- **Cart & Order Workflow:** Add/remove items, manage quantities, and place test orders seamlessly.
- **Admin Management:** Dedicated interface/API endpoints to add, update, and remove book items.
- **Responsive UI:** Clean, dark-mode inspired design optimized for mobile, tablet, and desktop screens.

---

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), Cors, Dotenv
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Deployment:** Vercel (Frontend), Render (Backend API), MongoDB Atlas (Cloud DB)

---

## ⚙️ Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone [https://github.com/Akhilkumawat005/BOOKMANIA.git](https://github.com/Akhilkumawat005/BOOKMANIA.git)
cd BOOKMANIA

1. Configure & Start Backend
cd backend
npm install

Create a .env file inside the backend/ folder:
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_jwt_key

Run the backend server:
npm start

2. Configure & Start Frontend
Open a new terminal tab:
cd frontend
npm install

Create a .env file inside the frontend/ folder:
VITE_API_URL=http://localhost:5000

Run the frontend dev server:
npm run dev

📁 Repository Structure
Plaintext
BOOKMANIA/
├── backend/
│   ├── models/         # Mongoose DB Schemas (Book, User, Order)
│   ├── routes/         # Express API Route Handlers
│   ├── middleware/     # JWT Auth & Error Handling
│   ├── .env.example    # Environment variable template
│   └── server.js       # Entry point for Express API
├── frontend/
│   ├── src/            # React Components, Pages, & Context
│   ├── .env.example    # Environment variable template
│   └── vite.config.js  # Vite configuration
└── README.md           # Project documentation