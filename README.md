# Flavoria | Full-Stack MERN Restaurant Management System

Flavoria is a premium, responsive Restaurant Management System built with the MERN stack (MongoDB, Express, React, Node.js) featuring JWT authentication, role-based authorization, dynamic menu filtering, table booking, simulated checkouts, and real-time status dispatching using Socket.io.

---

## 🚀 Features

### 🍲 Customer Experience
* **Gourmet Menu**: Search, sort, and filter foods by category, diet (Veg/Non-Veg), price ranges, and ratings.
* **Persistent Cart**: Powered by Redux Toolkit, persisting selections locally across sessions.
* **Coupon Codes**: Redeem promos (e.g., `WELCOME100` and `TASTE50`) with backend requirement checks.
* **Simulated Checkout**: Visual gateway overlays simulating card payments or COD checkouts.
* **Live Order Tracking**: Visual progress bar tracking order statuses (`pending` -> `accepted` -> `preparing` -> `ready` -> `out_for_delivery` -> `delivered`) in real time via Socket.io.
* **Table Reservations**: Book tables for specific times/party sizes with conflict/double-booking checks.
* **Item Reviews**: Verified reviews restrict ratings submissions to customers who ordered and received the dish.

### 🍳 Chef Dashboard (Kitchen Staff)
* **Real-time Order Queue**: Recieve alerts when a new ticket is placed.
* **Cooking Pipeline**: Advance order status from `pending` -> `accepted` -> `preparing` -> `ready`.

### 🛵 Delivery Partner Portal
* **Job Board**: View orders waiting for pickup and self-assign deliveries.
* **Drop-off Logs**: Pick up orders (`out_for_delivery`), view customer phone/address, and mark `delivered`.

### 💵 Cashier Billing Console
* **Order Indexing**: View billing logs and search tickets.
* **Settle COD**: Collect cash and mark COD payments as `paid`.

### 📊 Admin Control Center
* **Insights Charts**: Visual reports (Recharts) mapping sales trends, popular dishes, and status stats.
* **Full CRUD Management**: Manage foods, seat tables, create coupon rules, edit user roles, and audit reservations.

---

## 🛠️ Tech Stack

* **Frontend**: React.js (Vite), Redux Toolkit, Tailwind CSS, Axios, Recharts, Lucide Icons, Socket.io-client.
* **Backend**: Node.js, Express.js, Mongoose, MongoDB, Socket.io, bcryptjs, JWT, Helmet, express-rate-limit.

---

## ⚙️ Project Structure

```text
restaurant-management-system/
│
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Controller handlers
│   ├── middleware/      # Auth & Role filtering
│   ├── models/          # Schemas (User, Food, Order, Table, Coupon, etc.)
│   ├── routes/          # REST Endpoint routes
│   ├── seed/            # Seeder script
│   ├── sockets/         # Socket event bindings
│   ├── server.js        # Entry file
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/         # Redux store
│   │   ├── components/  # Navbar, Footer, Loading, Protected routes
│   │   ├── features/    # Redux slices (auth, cart, foods)
│   │   ├── pages/       # Customer pages & Staff dashboards
│   │   ├── services/    # Axios API client
│   │   ├── socket/      # Socket IO client
│   │   ├── App.jsx      # Router mapping
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
└── README.md
```

---

## 🔑 Development Credentials

Run the database seeder to register these preconfigured profiles for immediate testing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@restaurant.com` | `password123` |
| **Chef** | `chef@restaurant.com` | `password123` |
| **Delivery** | `delivery@restaurant.com` | `password123` |
| **Cashier** | `cashier@restaurant.com` | `password123` |
| **Customer** | `customer@restaurant.com` | `password123` |

---

## ⚡ Quick Start (Local Run)

### Prerequisites
* [Node.js](https://nodejs.org/) installed.
* [MongoDB](https://www.mongodb.com/) running locally (`mongodb://127.0.0.1:27017`).

### 1. Configure Environmental Variables
Create `.env` files from `.env.example` in both folders:
* Under `backend/`: Create a `.env` file containing port configurations and database string.
* Under `frontend/`: Create a `.env` file pointing to backend API and sockets.

### 2. Install Dependencies & Seed Data
At the root directory (`restaurant-management-system/`), run:
```bash
# Install all dependencies for root, backend, and frontend
npm run install-all

# Seed database with preset roles, menu items, coupons, and tables
npm run seed
```

### 3. Run the Applications
Run both the frontend client and backend api server concurrently with a single command from the root folder:
```bash
npm run dev
```
* The React client runs on [http://localhost:5173](http://localhost:5173)
* The Express server runs on [http://localhost:5000](http://localhost:5000)

