Unzip these CSV files into the SAME folder as the session notebook, then run the notebook top to bottom.
# Zepto Backend API - Quick Commerce REST Service

A modular, secure, and production-ready RESTful backend API for a Zepto quick-commerce system built with **Flask + SQLAlchemy + MySQL** and **JWT Role-Based Access Control (RBAC)**.

---

## Architecture Overview

```
zepto_backend_api/
├── app.py                     # Main Flask REST API with JWT authentication, RBAC & business logic
├── extensions.py              # SQLAlchemy database instance initialization
├── MODELS/                    # SQLAlchemy ORM database models
│   ├── user.py                # System users & roles (admin / customer)
│   ├── customer.py            # Customer profiles & city details
│   ├── product.py             # Product catalog & pricing
│   ├── inventory.py           # Real-time stock & warehouse tracking
│   ├── order.py               # Order placement & status lifecycle
│   ├── rider.py               # Delivery fleet riders
│   └── delivery.py            # Order-to-rider assignment & payment tracking
├── requirements.txt           # Python dependencies
├── .env                       # Local environment variables (excluded from Git)
├── .gitignore                 # Git ignore rules (.env, venv/, __pycache__/, *.pyc)
└── venv/                      # Python virtual environment
```

---

## Quick Start Guide

### 1. Configure Environment Variables

Create a `.env` file in the root directory (`zepto_backend_api/`) with your MySQL and JWT configuration:
```env
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=zepto_db
JWT_SECRET_KEY=your_secret_jwt_key
```

### 2. Install Dependencies

In your terminal / PowerShell:
```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Start the Flask Backend (Port 5000)

```powershell
.\venv\Scripts\python.exe app.py
```
Backend runs at: `http://127.0.0.1:5000`

---

## Authentication & Authorization

The API uses **JWT (`Flask-JWT-Extended`)** with a 15-minute access token expiry and custom `@role_required("admin")` protection.

- **Public Endpoints**: Database health check, user registration/login, product catalog browsing, and order placement.
- **Admin Endpoints**: Full CRUD and operational workflows protected via `Authorization: Bearer <access_token>`.

Configure your own accounts locally. Do not publish passwords or secret credentials.

---

## Key Features & API Endpoints

### System & Authentication
- `GET /db_check` — Verify active MySQL database connectivity.
- `POST /register` — Register a new user account with hashed password (`werkzeug.security`).
- `POST /login` — Authenticate credentials and generate a JWT access token.

### Product & Inventory Management
- `GET /products` & `GET /products/<id>` — Browse all products or fetch product details by ID.
- `POST /products` & `PUT /products/<id>` *(Admin)* — Create and update products with duplicate and price validation.
- `GET /inventory` & `GET /inventory/<id>` *(Admin)* — Monitor stock levels across products.
- `POST /inventory/<id>` & `PATCH /inventory/<id>` *(Admin)* — Initialize stock records and replenish existing inventory.

### Order Lifecycle & Stock Automation
- `POST /orders` — Place a new order (`cust_id`, `product_id`, `quantity`), validate available stock, calculate `order_val`, and automatically deduct inventory.
- `GET /orders` & `GET /orders/<id>` *(Admin)* — View all orders joined with product details.
- `PATCH /orders/<id>/cancel` *(Admin)* — Cancel `Confirmed` orders and automatically restore ordered quantities back to inventory.

### Fleet & Delivery Dispatcher
- `GET /riders`, `GET /riders/<id>` & `GET /riders/assigned` *(Admin)* — Manage fleet riders and inspect active delivery assignments.
- `POST /deliveries` *(Admin)* — Assign an available rider to a `Confirmed` order and transition order status to `Assigned`.
- `GET /deliveries` & `GET /deliveries/<id>` *(Admin)* — Track all delivery records.
- `PATCH /deliveries/<id>/status` *(Admin)* — Advance delivery pipeline (`Picked Up` → `In Transit` → `Delivered`) and auto-complete order status upon delivery.
- `PATCH /deliveries/<id>/payment_status` *(Admin)* — Mark payment as `Paid` once delivery is completed.

### Customer Management
- `GET /customer`, `GET /customer/<id>`, `POST /customer`, `PUT /customer/<id>`, `DELETE /customer/<id>` *(Admin)* — Full CRUD operations for customer records.