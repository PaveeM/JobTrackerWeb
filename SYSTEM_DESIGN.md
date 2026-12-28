# How JobTracker Works

**JobTracker** is a job application tracking web app that lets users create a verified account and manage all their job applications in one place—recording every stage from **Applied** to **Interview**, **Rejected**, or **Hired** with automatic timestamps.

---

## 1. The Big Picture

The system is made of four core parts working together:

```mermaid
flowchart LR
    User["Job Seeker (Browser)"] -- "1. Signs in & manages jobs" --> Frontend["Web App (HTML, JS & Bootstrap)"]
    Frontend -- "2. Sends API requests (JWT)" --> Server["Backend Server (Node.js & Express on Railway)"]
    Server -- "3. Reads & saves data" --> DB[("MySQL Database (users & jobs)")]
    Server -- "4. Sends verification & reset emails" --> Email["Email Service (Resend)"]
```

* **The Web App (HTML, CSS, JavaScript & Bootstrap):** The browser interface where users register, sign in, reset passwords, and manage their tracked applications.
* **The Backend Server (Node.js & Express.js on Railway):** Serves the web pages and exposes the `/api/auth` and `/api/jobs` REST endpoints for account management and job tracking.
* **The Database (MySQL):** Stores user accounts and each user's job applications, stage checkboxes, and status timestamps across two linked tables (`users` and `jobs`).
* **The Email Service (Resend):** Sends automated account verification and password-reset emails containing one-time links.

---

## 2. User Experience

```mermaid
flowchart LR
    Step1["1. Register & Verify Email"] --> Step2["2. Sign In (Email or Username)"]
    Step2 --> Step3["3. Add Job Applications"]
    Step3 --> Step4["4. Check Off Stages & Track Timestamps"]
```

1. **Guided Registration & Email Verification:** The sign-up form validates names, email format, and usernames live as the user types. After submitting, the user receives a verification email and must confirm their link before signing in.
2. **Flexible Sign-In & Password Recovery:** Verified users can log in with either their email address or username. If they forget their password, they can request a one-time reset link that remains valid for 1 hour.
3. **Personal Job Dashboard:** After signing in, the dashboard automatically loads only that user's job applications, ordered by the most recent application date.
4. **One-Click Status & Timestamp Tracking:** Every newly added job starts with **Apply** checked and timestamped. Checking or unchecking **Apply**, **Interview**, **Rejected**, or **Hired** immediately updates the database and records (or clears) the exact date and time of that change.

---

## 3. How Accounts & Data Stay Secure

Keeping each user's job search private happens automatically behind the scenes:

1. **Hashed Passwords:** Passwords are encrypted with `bcryptjs` before being stored in MySQL—plain-text passwords are never saved.
2. **Verified Access Only:** Newly registered accounts stay unverified (`is_verified = false`) until the user opens the unique verification token sent to their inbox.
3. **Token-Based Sessions (JWT):** Logging in issues a signed 7-day JSON Web Token stored in the browser and sent in the `Authorization` header on every job request. If the token is missing or expired, the user is redirected back to the sign-in page.
4. **Per-User Data Isolation:** Every query to view, update, or delete jobs checks the authenticated user's ID, ensuring users can only access their own records.

---

## 4. Pages in the Website

| Page | Purpose |
| :--- | :--- |
| **Sign In / Register / Recover** (`index.html`) | Combined authentication screen for signing in, registering a new account with live validation, or requesting a password reset email. |
| **Job Tracker Dashboard** (`homepage.html`) | Protected workspace for adding new job applications, toggling status stages with live timestamps, deleting entries, and logging out. |
| **Reset Password** (`reset-password.html`) | Dedicated page opened from a password-reset email link to enter and confirm a new password. |

---

## 5. Why It Was Built This Way

* **Single-Server Simplicity on Railway:** Express serves both the static frontend pages and the backend API from one Node.js server deployed on Railway, keeping setup simple and updates automatic whenever code is pushed to GitHub.
* **Structured Relational Data:** MySQL links `jobs` directly to `users` via a foreign key with cascading deletes, keeping application records organized and consistent.
* **Stateless Authentication:** Using JWT tokens lets the server authenticate every API call without maintaining server-side session storage.
* **Lightweight Frontend:** Built with standard HTML, CSS, JavaScript, and Bootstrap—no bundler or heavy framework needed, keeping pages fast and easy to maintain.

---

## 6. Future Improvements

As the app grows, it can be upgraded in stages:

* **Stronger Security Hardening:** Move frontend files into a dedicated `public/` directory (instead of serving from the repository root), sanitize job fields before rendering in the table to prevent XSS, add rate limiting on auth endpoints, and move JWT storage from `localStorage` to `HttpOnly` cookies.
* **Search, Filtering & Editing:** Add keyword search, status filter tabs (e.g., Interviewing, Hired), and the ability to edit job details or save notes and job-posting URLs.
* **Production Email Delivery:** Connect a verified custom domain in Resend (replacing `onboarding@resend.dev`) and add a "Resend Verification Email" option on the sign-in page.
* **Dashboard Insights & Reminders:** Display summary metrics (total applied, interview rate, offers) and add optional reminders to follow up on open applications.
