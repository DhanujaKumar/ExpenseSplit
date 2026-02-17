# 💸 Split Expense Management System

A full-stack web application that allows users to create groups, add members, record shared expenses, and compute the **minimum number of transactions required to settle balances**.

This project implements a **manual settlement algorithm** to accurately calculate debts and optimize transactions.

---

## 🚀 Features

### 👥 Group Management
- Create new groups
- Add members using email

### 💰 Expense Tracking
- Add shared expenses
- Equal split
- Custom split
- Track who paid and who owes

### 🧮 Smart Settlement Algorithm
- Calculates net balance of each member
- Minimizes number of transactions
- Handles equal and custom splits correctly
- No external optimization libraries used

---

## 🏗️ Tech Stack

### Frontend
- React.js
- React Router
- Axios
- CSS

### Backend
- Node.js
- Express.js

### Database
- MySQL

---

## 🧠 Settlement Algorithm Explanation

The system follows these steps:

### Step 1: Calculate Net Balance
For each member:
```
Net Balance = Total Paid - Total Share
```

### Step 2: Separate Members
- Creditors (positive balance)
- Debtors (negative balance)

### Step 3: Greedy Settlement
- Match highest debtor with highest creditor
- Transfer minimum possible amount
- Repeat until balances become zero

### Time Complexity
O(n log n)

This ensures minimum transactions are required to settle all debts.

---

## 🗄️ Database Tables

### 1️⃣ users
- id
- name
- email
- password
- created_at

---

### 2️⃣ expenses
- id
- group_name
- total_amount
- created_by
- created_at

---

### 3️⃣ expense_participants
- id
- expense_id
- user_id
- paid_amount
- share_amount
- net_amount


## ⚙️ Installation & Setup

### 1️⃣ Clone Repository
```bash
git clone https://github.com/DhanujaKumar/ExpenseSplit.git
cd ExpenseSplit
```

### 2️⃣ Backend Setup
```bash
cd backend
npm install
```

### 3️⃣ Frontend Setup
```bash
npm install
```

### 4️⃣ Configure Database
- Create a database
- Run SQL schema
- Update `.env` file with database credentials

---

## 📂 Project Structure


```
SPLIT-EXPENSE/
│
├── backend/
│   ├── node_modules/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── node_modules/
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── utils/                
│   │   └── settlement.js
|       
│   │
│   ├── AddPeople.css
│   ├── AddPeople.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── Expense.css
│   ├── Expense.jsx
│   ├── Login.css
│   ├── Login.jsx
│   ├── Register.css
│   ├── Register.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md

```

---

## 🔍 Example Scenario

### Members:
A, B, C

### Expense:
A paid ₹900 equally among 3 members.

Each share = ₹300

### Net Balances:
- A: +600
- B: -300
- C: -300

### Settlement:
- B → A : ₹300  
- C → A : ₹300  

Only 2 transactions required.

---


## 🧮 Example: Custom Split with Multiple Creditors

### 👥 Members
A, B, C, D

---

## 💰 Expense Details

Total Expense = ₹2000  
Paid by:
- A paid ₹1200  
- B paid ₹800  

Custom Split (not equal):

| Member | Share Amount |
|--------|-------------|
| A      | ₹500        |
| B      | ₹400        |
| C      | ₹600        |
| D      | ₹500        |

Total Share = ₹2000 ✅

---

## 🔢 Step 1: Calculate Net Amount

```
Net Amount = Paid Amount − Share Amount
```

| Member | Paid | Share | Net Amount |
|--------|------|-------|------------|
| A      | 1200 | 500   | +700       |
| B      | 800  | 400   | +400       |
| C      | 0    | 600   | -600       |
| D      | 0    | 500   | -500       |

---

## 📌 Identify Creditors & Debtors

### Creditors (Positive Balance)
- A → +700  
- B → +400  

### Debtors (Negative Balance)
- C → -600  
- D → -500  

This is a **multi-creditor scenario**.

---

## 🔄 Settlement Process (Greedy Algorithm)

### 1️⃣ C pays A ₹600  
Updated balances:
- A → +100  
- C → 0  

### 2️⃣ D pays A ₹100  
Updated balances:
- A → 0  
- D → -400  

### 3️⃣ D pays B ₹400  
Updated balances:
- B → 0  
- D → 0  

---

## ✅ Final Optimized Transactions

- C → A : ₹600  
- D → A : ₹100  
- D → B : ₹400  

Total Transactions = 3

---


## 👨‍💻 Author

Dhanuja Kumar

---

