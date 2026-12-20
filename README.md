# 🍽️ DineDesk – Restaurant Ordering Platform

**A Full-Stack Restaurant Management and Online Food Ordering System**

DineDesk is a web-based restaurant ordering and management platform designed to simplify restaurant operations and improve the customer dining experience. It provides an integrated solution for browsing food menus, placing orders, booking tables, managing payments, and monitoring restaurant activities.

The platform includes separate functionalities for customers, staff, kitchen personnel, and administrators.

---

## 📌 Project Overview

DineDesk aims to digitize restaurant operations through a centralized platform where customers can conveniently order food and reserve tables, while restaurant administrators can manage products, orders, reservations, users, and payments.

The application provides an intuitive interface, database-driven operations, and role-based access control.

## ✨ Key Features

### 👤 User Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.
- Logout functionality.

### 🍕 Food Menu Management
- Browse available food items.
- View product descriptions and prices.
- Search and filter food products.
- Organize products by categories.
- Admin can manage food products.

### 🛒 Shopping Cart & Checkout
- Add products to cart.
- Update product quantities.
- Remove products from cart.
- Calculate order subtotal, GST, and total amount.
- Place food orders.

### 📦 Order Management
- Place and track food orders.
- View order history.
- Manage order status.
- Admin and authorized staff can process orders.
- Kitchen order status management.

### 📅 Table Reservation
- Book restaurant tables.
- Select reservation date and time.
- Specify number of guests.
- View reservation history.
- Manage reservation requests.

### 👥 Staff & User Management
- Manage registered users.
- Create staff accounts.
- Assign user roles.
- View user information.

### 💳 Payments & Billing
- View payment records.
- Manage payment statuses.
- Generate order invoices.
- Print or save invoices as PDF.

*Payment status management is currently manual; a live payment gateway is not integrated.*

### 📊 Analytics Dashboard
- View total registered users.
- Monitor total orders.
- Track reservations.
- View paid revenue.
- Monitor payment statuses.
- Analyze order and reservation statuses.

### 🔔 Notification System
- View personal notifications.
- Mark notifications as read.
- Admin announcements for registered users.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend and application framework |
| React.js | User interface |
| JavaScript | Application programming |
| Tailwind CSS | Styling and responsive design |
| Node.js | JavaScript runtime |
| Next.js API Routes | Backend APIs |
| PostgreSQL | Relational database |
| Prisma ORM | Database management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Git & GitHub | Version control |

---

## 🏗️ Application Architecture

DineDesk follows a full-stack web application architecture.

```text
             DineDesk Platform
                    |
          Next.js Application
                    |
          ---------------------
          |                   |
      Frontend             Backend
       React            API Routes
          |                   |
          |              Authentication
          |              Business Logic
          |                   |
          -----------|--------
                     |
                 Prisma ORM
                     |
                 PostgreSQL
```

---

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| ADMIN | Complete restaurant management |
| STAFF | Authorized restaurant operations |
| KITCHEN | Kitchen order processing |
| CUSTOMER | Food ordering and table reservations |

---

## 📂 Project Structure

```text
DineDesk/
│
├── prisma/
│   ├── schema.prisma
│   └── seed.js
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── analytics/
│   │   │   ├── menu/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── reservations/
│   │   │   ├── tables/
│   │   │   └── users/
│   │   │
│   │   ├── api/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── menu/
│   │   ├── notifications/
│   │   ├── orders/
│   │   ├── register/
│   │   ├── reservation/
│   │   └── reservations/
│   │
│   └── lib/
│       └── prisma.js
│
├── .gitignore
├── package.json
├── package-lock.json
├── jsconfig.json
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these instructions to run DineDesk on your local machine.

### Prerequisites

Install the following:

- Node.js
- npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/aayushii27/DineDesk.git
```

### Step 2: Navigate to the Project

```bash
cd DineDesk
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root directory.

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE_NAME"
JWT_SECRET="YOUR_PRIVATE_SECRET"
```

Replace the database details with your PostgreSQL credentials.

**Important:** Never upload your `.env` file or expose your database credentials and JWT secret on GitHub.

### Step 5: Configure Prisma

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate dev
```

### Step 6: Start the Development Server

```bash
npm run dev
```

### Step 7: Open the Application

Visit:

http://localhost:3000

---

## 🗄️ Database

DineDesk uses PostgreSQL as its relational database and Prisma ORM for database operations.

The database manages information related to:

- Users and authentication.
- Food categories and products.
- Customer orders and order items.
- Table reservations.
- Payments and billing.
- Notifications.

---

## 🔐 Security

The application includes:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Role-based authorization.
- Server-side validation for important operations.
- Environment variables for sensitive configuration.

---

## 🚀 Future Enhancements

The following improvements can be considered for future versions:

- Online payment gateway integration.
- Real-time order tracking.
- Email and SMS notifications.
- Restaurant sales reports and advanced analytics.
- Customer reviews and ratings.
- Discount coupons and loyalty rewards.
- Live table availability.
- Cloud deployment and production monitoring.

---

## 🎯 Project Objectives

1. To develop a digital restaurant ordering platform.
2. To simplify food ordering and table reservation.
3. To automate restaurant order management.
4. To provide centralized staff and user management.
5. To improve restaurant operational efficiency.
6. To provide useful business insights through analytics.

---

## 👩‍💻 Developer

**Developed by:** Aayushi Gurav

**Project Name:** DineDesk – Restaurant Ordering Platform

**Domain:** Full-Stack Web Development

**Repository:** [GitHub – DineDesk](https://github.com/aayushii27/DineDesk)

---

## 📄 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project interesting, consider giving the repository a star!

**Thank you for visiting DineDesk! 🍽️**
