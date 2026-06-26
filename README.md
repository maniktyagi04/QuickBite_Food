# 🍔 QuickBite - Full-Stack Food Ordering System

QuickBite is a full-stack food ordering application built with a React/TypeScript frontend and a Node.js/Express/TypeScript backend using Prisma ORM and SQLite. 

The primary objective of this project is **academic learning**, demonstrating core **Object-Oriented Programming (OOP)** pillars, **SOLID Design Principles**, **Unified Modeling Language (UML)** architecture, **Entity-Relationship (ER)** database modeling, and the **Structural Adapter Design Pattern**.

---

## 🏗️ System Architecture & Diagrams
Visual specifications detailing the system's class architecture and entity mappings are located in the `docs/` folder:
* 📊 **UML Class Diagram:** [docs/UML_Class_Diagram.md](docs/UML_Class_Diagram.md) (Inheritance, Compositions, Interfaces)
* 🗄️ **ER Database Diagram:** [docs/ER_Diagram.md](docs/ER_Diagram.md) (Primary/Foreign keys, Cardinalities)

---

## 🎓 Design Principles & Patterns Demonstrated

### 1. Core OOP Pillars
* **Inheritance:** The base [`User` class](backend/src/domain/User.ts#L7) defines core profile properties and is extended by role-specific subclasses: [`Customer`](backend/src/domain/User.ts#L33) and [`Admin`](backend/src/domain/User.ts#L78).
* **Encapsulation:** Internal properties (e.g., password hashes, list compositions, billing calculations) are strictly encapsulated using `private` or `_` prefixes and exposed exclusively via public getter/setter methods.
* **Composition:** Objects are composed of structural sub-entities where lifetime ownership is strictly managed by the parent:
  * `Restaurant` ── possesses ──► `MenuItem` elements.
  * `Cart` ── possesses ──► `CartItem` elements.
  * `Order` ── possesses ──► `OrderItem` elements.
* **Polymorphism:** Payment methods implement the [`PaymentMethod` interface](backend/src/domain/interfaces.ts#L15-L17) dynamically. Subclasses override `pay(amount)` to execute polymorphic behaviors:
  * `UpiPayment` ➔ *"Paid ₹X via UPI"*
  * `CardPayment` ➔ *"Paid ₹X via Card"*
  * `CashPayment` ➔ *"Cash On Delivery selected"*

### 2. SOLID Design Mappings
* **Single Responsibility (SRP):** Backend logic is organized into clean, single-purpose service files: `AuthService`, `RestaurantService`, `CartService`, `OrderService`, and `PaymentService`.
* **Open/Closed (OCP):** Introducing a new payment method (e.g., `NetBankingPayment`) is done by creating a new class implementing `PaymentMethod`, requiring no modifications to the central `PaymentService`.
* **Liskov Substitution (LSP):** Any subclass of `PaymentMethod` can replace a parameter expecting the parent interface without modifying the transaction sequence.
* **Interface Segregation (ISP):** User capabilities are split into thin, focused interfaces: [`CustomerActions`](backend/src/domain/interfaces.ts#L3-L7) and [`AdminActions`](backend/src/domain/interfaces.ts#L9-L12).
* **Dependency Inversion (DIP):** The payment execution engine depends strictly on the `PaymentMethod` abstraction rather than concrete subclasses.

### 3. Structural Design Pattern: Adapter Pattern
We simulate integration with a third-party payment gateway that returns:
```json
{ "totalPrice": 497, "gatewayTxnId": "TXN_123", "status": "SUCCESS" }
```
Our system expects:
```json
{ "amount": 497, "transactionId": "TXN_123", "paymentStatus": "COMPLETED" }
```
The [`PaymentAdapter` class](backend/src/adapters/PaymentAdapter.ts) acts as a structural bridge, adapting the incompatible gateway schema to our system's target interface.

---

## ⚡ Quick Setup & Installation

Follow these steps to run the backend database, API services, and frontend interface locally.

### Prerequisite
Ensure you have [Node.js (v18+)](https://nodejs.org/) installed.

---

### 1. Backend Setup & DB Migration
Open your terminal and navigate to the backend folder:
```bash
cd backend
npm install
```

Create a local environment variables file by copying the template:
```bash
cp .env.example .env
```

Sync the database schema and seed the database with initial menu items and user accounts:
```bash
npx prisma migrate dev --name init
```

Start the backend application server:
```bash
npm run dev
```
*The API server will launch at `http://localhost:5002`.*

---

### 2. Frontend Setup
Open a new terminal window at the project root directory:
```bash
cd frontend
npm install
npm run dev
```
*The Vite React development server will start at **`http://localhost:5174/`** (or `5173`).*

---

## 🧪 Testing and Exploration

### 1. Log In (Pre-seeded Mock Accounts)
Open `http://localhost:5174` in your browser and use one of the preconfigured profiles:
* **Customer Account:** `customer@quickbite.com` / `password123`
* **Admin Account:** `admin@quickbite.com` / `password123`

### 2. Pedagogy OOP Console Inspector
At the bottom of the browser window, you will find the **Academic OOP & SOLID Console Inspector**. This console displays a live log of backend class instantiations, polymorphic executions, and adapter conversions as you interact with the UI.

### 3. Run Standalone OOP Unit Tests
To test the design patterns and domain structures in isolation, navigate to the `backend/` folder and run:
```bash
npm run test-oop
```
This prints the OOP, SOLID, and Adapter validation logs directly in your command line.
