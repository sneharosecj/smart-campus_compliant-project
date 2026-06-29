# Smart Campus Complaint System — Project Structure Guide

This document explains every folder and file in the project, what it does, and how they connect.

## Big Picture

The project has two separate folders that run independently:

- **`backend/`** — the server. Handles data, logic, security. Talks to MongoDB.
- **`frontend/`** — the website itself. What the user sees and clicks on in the browser.

They talk to each other over HTTP: the frontend sends requests like "log this user in" or "give me all complaints," and the backend responds with data.

---

## BACKEND (`backend/`)

| File/Folder | What it does |
|---|---|
| `server.js` | The entry point. Starts the Express server, connects to the database, and tells the app which routes handle which URLs. This is the file you run with `npm run dev`. |
| `.env` | Secret settings — database connection string, port number, JWT secret key. Kept separate from code so secrets aren't hardcoded. |
| `package.json` | Lists which npm packages this project needs (Express, Mongoose, etc.) and the shortcut commands (`npm run dev`, `npm run seed`). |

### `config/`
| File | Purpose |
|---|---|
| `db.js` | One job: connect to MongoDB using the connection string from `.env`. Prints a clear error if it can't connect. |

### `models/` — *the shape of your data*
Think of these as blueprints for what gets stored in the database.

| File | Purpose |
|---|---|
| `User.js` | Defines a user: name, email, password (auto-hashed for security), role (student/admin/superadmin), and category (only for admins). |
| `Complaint.js` | Defines a complaint: title, description, category, which student submitted it, status (Pending/In Progress/Resolved/Rejected), admin remarks. |
| `Category.js` | Defines a department/category, like "Library Admin" or "IT Support." |
| `Announcement.js` | Defines an announcement: title, message, who posted it. |

### `controllers/` — *the actual logic*
Each function here does one specific job: "create a complaint," "delete a user," etc. This is where the real work happens — checking permissions, talking to the database, sending back a response.

| File | Purpose |
|---|---|
| `authController.js` | Handles registration, login, and "who am I" (returns logged-in user's info). |
| `complaintController.js` | Handles everything about complaints: create, view (filtered by role), edit, delete, and the stats/report numbers. |
| `categoryController.js` | Create/view/edit/delete categories (departments). |
| `userController.js` | Super Admin managing accounts: create admins, edit/delete users, and admins viewing students in their category. |
| `announcementController.js` | Create/view/delete announcements shown on the Home page. |

### `routes/` — *the map of URLs*
Each file says "when a request comes to this URL, send it to that controller function." It also decides who's allowed to even make the request (logged in? right role?).

| File | Maps to URLs starting with |
|---|---|
| `authRoutes.js` | `/api/auth/...` (register, login) |
| `complaintRoutes.js` | `/api/complaints/...` |
| `categoryRoutes.js` | `/api/categories/...` |
| `userRoutes.js` | `/api/users/...` |
| `announcementRoutes.js` | `/api/announcements/...` |

### `middleware/`
| File | Purpose |
|---|---|
| `auth.js` | Two security checkpoints: `protect` checks "are you logged in?" (valid token), and `authorize` checks "are you allowed to do this?" (right role — e.g., only superadmin can delete categories). |

### `utils/`
| File | Purpose |
|---|---|
| `seed.js` | A one-time setup script (`npm run seed`) that creates the 12 default categories and the first Super Admin account, so you have something to log in with on day one. |

---

## FRONTEND (`frontend/`)

| File/Folder | Purpose |
|---|---|
| `public/index.html` | The single HTML page everything gets injected into. You won't really touch this. |
| `src/index.js` | The starting point of the React app — renders `App.js` onto the page. |
| `src/App.js` | The traffic controller. Defines every page/URL in the site and which component shows for each (`/login` → Auth page, `/admin-dashboard` → AdminDashboard, etc.) |
| `package.json` | Lists frontend packages needed (React, React Router, Axios) and run commands (`npm start`). |

### `src/api/`
| File | Purpose |
|---|---|
| `axios.js` | A pre-configured connection to the backend. Automatically attaches your login token to every request, so you don't have to repeat that everywhere. |

### `src/context/`
| File | Purpose |
|---|---|
| `AuthContext.js` | Keeps track of "who is currently logged in" across the whole app, and provides `login()`, `register()`, `logout()` functions any page can use. |

### `src/components/` — *reusable building blocks*
| File | Purpose |
|---|---|
| `Navbar.js` | The top navigation bar — shows different links depending on whether you're a student, admin, superadmin, or not logged in. |
| `ProtectedRoute.js` | A guard. Wraps pages that require login (and sometimes a specific role) — kicks you to the login page if you don't qualify. |
| `ComplaintCard.js` | A small reusable card showing one complaint's title/status/category — used on the Home page. |
| `StatsBar.js` | The row of number boxes (Total/Pending/In Progress/Resolved/Rejected) shown on dashboards. |

### `src/pages/` — *one file per screen*
| File | Purpose |
|---|---|
| `Auth.js` | Combined Login + Sign Up page with a tab switch. |
| `Home.js` | Landing page — shows announcements and recent complaints (if logged in). |
| `AddComplaint.js` | Form for students to submit a new complaint. |
| `MyComplaints.js` | Student's list of their own complaints, with stats, view/edit/delete. |
| `ComplaintDetails.js` | Full detail view of one complaint — students can edit (if still Pending), admins/superadmins can update status. |
| `AdminDashboard.js` | What an Admin sees after login — complaints in their category, stats, update/delete. |
| `AdminStudents.js` | List of students who've filed complaints in the Admin's category. |
| `SuperAdminDashboard.js` | System-wide view — all complaints, filterable by category, plus full reports. |
| `ManageUsers.js` | Super Admin creates/deletes admin accounts and reassigns their category. |
| `ManageCategories.js` | Super Admin adds/removes departments/categories. |
| `ManageAnnouncements.js` | Super Admin posts/deletes announcements. |

### `src/styles/`
| File | Purpose |
|---|---|
| `App.css` | All the visual styling — colors, layout, responsive behavior for mobile. One file for the whole app, kept simple on purpose. |

---

## How a request actually flows (example: submitting a complaint)

1. Student fills out the form on `AddComplaint.js`.
2. It calls `api.post('/complaints', ...)` using `axios.js`.
3. Backend's `complaintRoutes.js` receives it, checks `middleware/auth.js` (logged in? student role?).
4. Passes to `complaintController.js`'s `createComplaint` function.
5. That function uses the `Complaint.js` model to save it in MongoDB.
6. Response goes back to the student's browser — they get redirected to "My Complaints."

That request/response pattern — **page → axios → route → middleware → controller → model → database** — is the same for every single feature in the app.
