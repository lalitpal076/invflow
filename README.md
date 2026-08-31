# InvFlow | Inventory & Catalog Manager

InvFlow is a full-stack web application designed for store owners to manage their product catalog, monitor inventory levels, adjust stock, and view real-time statistics.

---

## 🚀 Tech Stack

### Frontend
- **Framework**: [React](https://react.dev/) ( [Vite](https://vite.dev/))
- **Routing**: [React Router DOM](https://reactrouter.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (native `http` module, no heavy Express framework)
- **Database**: [MongoDB](https://www.mongodb.com/) (using native MongoDB Driver)
- **Authentication**: Custom cookie-based session management (`sid` cookies with TTL index session cleanup in MongoDB)

---

## 📂 Project Structure

```text
Project3/
├── backend/
│   ├── api/                 # Vercel Serverless Function entry point
│   ├── config/              # Database configuration (MongoDB client connection)
│   ├── controllers/         # Request handling & database operations
│   ├── middlewares/         # Authentication & security middlewares
│   ├── models/              # Data schemas/structures
│   ├── routes/              # Manual HTTP router
│   ├── utils/               # Body parsers, CORS headers, query parsers
│   ├── vercel.json          # Vercel deployment configuration
│   ├── server.js            # Local server entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable React components
    │   ├── context/         # Auth & state management contexts
    │   ├── pages/           # Pages (Dashboard, Inventory, Login, Signup)
    │   ├── api.js           # API fetch wrapper connecting to backend
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally on `mongodb://127.0.0.1:27017`

### 1. Setup Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (optional, falls back to localhost if not found):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017
   ```
4. Start the backend development server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:3005`.

### 2. Setup Frontend
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will run on the port specified by Vite (usually `http://localhost:5173`).

---
