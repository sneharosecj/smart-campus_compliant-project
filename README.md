# Smart Campus Complaint and Issue Tracking System

A full-stack MERN application (MongoDB, Express, React, Node.js).

## Folder Structure

```
campus-complaint-system/
├── backend/      → Node.js + Express + MongoDB API
└── frontend/     → React app
```

## 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (copy `.env.example` and edit if needed):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campus_complaints
JWT_SECRET=replace_this_with_a_long_random_secret_key
JWT_EXPIRE=7d
```

Make sure MongoDB is running locally (or use a MongoDB Atlas connection string).

Seed the 12 default categories + one Super Admin account:

```bash
npm run seed
```

This creates:
- 12 categories (Hostel Warden, CSE Dept Admin, etc.)
- Super Admin login → email: `superadmin@campus.edu`  password: `SuperAdmin@123`

Start the backend:

```bash
npm run dev
```

Backend runs on **http://localhost:5000**

## 2. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs on **http://localhost:3000**

## 3. How to Use

1. Login as Super Admin (`superadmin@campus.edu` / `SuperAdmin@123`).
2. Go to **Manage Users** → create Admin accounts and assign each to a category (e.g. "Hostel Warden"). You can also reassign an existing admin's category from the dropdown in the users table.
3. Go to **Manage Categories** to add/remove categories if needed.
4. Go to **Announcements** to post campus-wide announcements (these show up on everyone's Home page).
5. Logout, then go to **Login / Sign Up** → "Sign Up" tab to create a Student account.
6. As a Student: submit a complaint, pick a category, track its status under "My Complaints" (includes a stats summary: total / pending / in progress / resolved / rejected).
7. As the matching Admin: login, go to **Admin Dashboard** (also shows category stats), open a complaint and update its status/remarks. Use **My Students** to see which students have filed complaints in your category.
8. As Super Admin: view **Reports & Complaints** for system-wide stats and a per-category breakdown, filter by category, delete invalid complaints.

## Roles Summary

| Role | Capabilities |
|------|--------------|
| Student | Register/login, submit complaints, view/edit/delete own pending complaints, track status, see personal stats |
| Admin | Login (created by Super Admin), view/update/delete complaints in their assigned category, view category stats, view students in their category |
| Super Admin | Manage admins & categories (incl. reassigning admin categories), manage announcements, view/manage all complaints and system-wide reports |

## Troubleshooting: "Registration Failed"

This almost always means the **frontend can't reach the backend** — the request never got a response, so it falls back to a generic message. Check, in this order:

1. **Is the backend actually running?** In the backend terminal you should see `MongoDB Connected: ...` and `Server running on port 5000`. If you see a `FATAL` error instead, read it — it tells you exactly what's wrong (missing `.env`, MongoDB not running, bad connection string, etc.)
2. **Is MongoDB running?** If using a local install, start it (e.g. `mongod`). If using MongoDB Atlas, make sure your IP is whitelisted and the connection string in `backend/.env` is correct.
3. **Did you run `npm install` in `backend/`?** Missing `node_modules` will crash the server on startup.
4. **Open the browser console (F12) → Network tab** while registering. If the request to `/api/auth/register` shows "(failed)" or a CORS error instead of a status code, the backend isn't reachable from the frontend — re-check steps 1–2.
5. **Is the frontend pointing at the right URL?** `frontend/src/api/axios.js` expects the backend at `http://localhost:5000`. If you changed the backend port, update this too.

A working `.env` file is already included in this project (`backend/.env`) with sensible local defaults, so as long as MongoDB is running locally on its default port, `npm run dev` in `backend/` should work immediately.

## Tech Stack

- **Frontend:** React, React Router, Axios
- **Backend:** Node.js, Express, JWT auth, bcrypt password hashing
- **Database:** MongoDB with Mongoose

## Home Page

The Home page (`frontend/src/pages/Home.js`) doubles as the site's About/landing page:

- **Hero** with a "Department Directory" board listing all 12 categories live from the database.
- **Announcements + Recent Complaints** (only shown once logged in).
- **Features** grid covering the core product functions.
- **Workflow** — the 4-step Submit → Route → Resolve → Track pipeline.
- **Specifications** — a spec sheet of roles, statuses, auth, and tech stack.
- **About** — a short explanation of what the system is for.

Fonts (Fraunces + JetBrains Mono) are loaded via Google Fonts in `frontend/public/index.html` — this needs an internet connection at runtime. If you're running somewhere fully offline, those two font-family references in `App.css` will just fall back to the next font in the stack (Georgia / Consolas) with no breakage.
