# EduStrand AI – Ghana AI Lesson Planner 🇬🇭

AI-powered lesson plan generator aligned with Ghana's NaCCA Basic School curriculum. Built for Ghanaian teachers to save hours of manual planning.

---

## ✨ Features

### Free Plan (GHS 0/month)
- ✅ 3 AI-generated lesson plans per day
- ✅ NaCCA curriculum alignment
- ✅ Ghanaian cultural context & examples
- ❌ PDF export
- ❌ Lesson history

### Premium Plan (GHS 29/month)
- ✅ Unlimited AI-generated lesson plans
- ✅ NaCCA curriculum alignment
- ✅ Ghanaian cultural context & examples
- ✅ PDF export & download
- ✅ Save & view lesson history
- ✅ Priority AI generation

---

## 🏗️ Tech Stack

| Layer      | Technology                                |
|------------|-------------------------------------------|
| Frontend   | React (Vite), Tailwind CSS, Axios         |
| Backend    | Node.js, Express.js                       |
| Database   | MongoDB (Mongoose)                        |
| Auth       | JWT + bcrypt                              |
| AI         | Google Gemini 2.0 Flash                   |
| Payments   | Stripe Checkout                           |
| State      | React Context API                         |

---

## 📁 Project Structure

```
/backend
├── server.js                 # Express app + MongoDB connection
├── .env                      # Environment variables
├── .env.example              # Template for env vars
├── /models
│   ├── User.js               # User schema (auth, subscription, usage)
│   └── Lesson.js             # Saved lesson plans
├── /controllers
│   ├── authController.js     # Register, Login, Profile
│   ├── lessonController.js   # Generate, History, Delete
│   └── paymentController.js  # Stripe checkout & webhooks
├── /middleware
│   └── authMiddleware.js     # JWT auth + Premium access checks
├── /routes
│   ├── authRoutes.js         # /api/auth/*
│   ├── lessonRoutes.js       # /api/generate-lesson, /api/lessons/*
│   └── paymentRoutes.js      # /api/payments/*
└── /services
    └── aiService.js          # Gemini AI integration

/frontend
├── /src
│   ├── App.jsx               # Router + AuthProvider
│   ├── main.jsx              # Entry point
│   ├── index.css             # Global styles + animations
│   ├── /context
│   │   └── AuthContext.jsx   # Auth state management
│   ├── /services
│   │   └── api.js            # Axios instance + interceptors
│   ├── /pages
│   │   ├── LandingPage.jsx   # Public marketing page
│   │   ├── LoginPage.jsx     # Sign in
│   │   ├── RegisterPage.jsx  # Create account
│   │   └── DashboardPage.jsx # Main app (lesson generator)
│   └── /components
│       ├── ProtectedRoute.jsx # Auth route guard
│       └── PricingModal.jsx   # Upgrade pricing overlay
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ (https://nodejs.org)
- **MongoDB** – either:
  - Local install (https://www.mongodb.com/try/download/community)
  - **OR** MongoDB Atlas free tier (recommended): https://www.mongodb.com/atlas
- **Gemini API Key** from https://aistudio.google.com/apikey
- **Stripe Account** (optional, for payments): https://dashboard.stripe.com

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Copy the example and fill in your keys:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173

# MongoDB — use Atlas connection string or local
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/edustrand
# OR for local: mongodb://localhost:27017/edustrand

# JWT
JWT_SECRET=your_strong_random_secret_here
JWT_EXPIRES_IN=7d

# Stripe (get from https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 3. Set Up MongoDB Atlas (Free)

If you don't have MongoDB installed locally:

1. Go to https://www.mongodb.com/atlas
2. Create a free M0 cluster
3. Create a database user (username + password)
4. Whitelist your IP (or use `0.0.0.0/0` for dev)
5. Click **Connect** → **Drivers** → copy the connection string
6. Paste it as `MONGODB_URI` in your `.env`

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm start

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

### 5. Stripe Setup (for payments)

1. Create a Stripe account at https://dashboard.stripe.com
2. Get your **test API keys** from the dashboard
3. For webhooks in development, use [Stripe CLI](https://stripe.com/docs/stripe-cli):
   ```bash
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```
4. Copy the webhook secret (`whsec_...`) to your `.env`

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint            | Auth | Description           |
|--------|---------------------|------|-----------------------|
| POST   | `/api/auth/register`| No   | Create new account    |
| POST   | `/api/auth/login`   | No   | Sign in               |
| GET    | `/api/auth/me`      | JWT  | Get current user      |

### Lessons
| Method | Endpoint                   | Auth    | Description              |
|--------|----------------------------|---------|--------------------------|
| POST   | `/api/generate-lesson`     | JWT     | Generate AI lesson plan  |
| GET    | `/api/lessons/history`     | Premium | Get saved lessons        |
| DELETE | `/api/lessons/:id`         | Premium | Delete a saved lesson    |

### Payments
| Method | Endpoint                              | Auth | Description              |
|--------|---------------------------------------|------|--------------------------|
| POST   | `/api/payments/create-checkout-session`| JWT  | Start Stripe checkout    |
| GET    | `/api/payments/status`                | JWT  | Get subscription status  |
| POST   | `/api/payments/webhook`               | No   | Stripe webhook handler   |

---

## 🔒 Security Notes

- Passwords are hashed with **bcrypt** (12 salt rounds)
- JWTs expire in 7 days by default
- Stripe webhooks are verified with signature checking
- Premium subscriptions auto-downgrade on expiry
- Axios interceptors auto-logout on 401 responses
- User passwords are excluded from query results by default (`select: false`)

### JWT vs Cookie Approach

This project uses **localStorage + Bearer token** for simplicity. For production with stricter security:

- Use **HTTP-only cookies** with `SameSite=Strict` to prevent XSS token theft
- Add CSRF protection
- Set `Secure` flag in production (HTTPS only)

---

## 📦 Deployment

### Backend (Render / Railway)
1. Connect your repo
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add all environment variables from `.env`

### Frontend (Vercel / Netlify)
1. Connect your repo, set root to `/frontend`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add env var: `VITE_API_URL=https://your-backend-url.com/api`

---

## 📄 License

MIT License – Built with ❤️ for Ghanaian Teachers.
