# FOUND. — Campus Lost and Found Portal

A responsive, database-driven campus lost and found portal. The original homepage design (cream editorial layout, warm typography and terracotta accents) was preserved and extended into a complete full-stack application with authentication, listings, claim-based contact, dashboards and admin controls.

## Technology stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES modules, Fetch API)
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** MongoDB with Mongoose
- **Authentication:** bcrypt password hashing + signed JWT stored in an httpOnly cookie (Bearer tokens also accepted for Postman)
- **Uploads:** Multer (local disk storage, type/size restricted)
- **Configuration:** dotenv
- **No frontend framework** is used.

## Features

- Responsive homepage with hero, live MongoDB-powered recent items, reporting actions, How It Works and a shared footer.
- Registration, login, logout, protected pages, bcrypt hashing and role-based authorization (`user` / `admin`).
- Lost/found reporting with category, description, location, date, optional image (mobile camera capture supported), edit and delete.
- Browse page with keyword, category, location, type filters, clear filters and **date sorting (newest / oldest first)**.
- Item detail pages with private claim submission instead of exposing contact details.
- Claim workflow: Pending → Approved → Rejected → Completed, with owner/admin review and claimant tracking.
- User dashboard: my lost items, my found items, submitted claims, claims received, statuses and actions.
- Admin dashboard: counts, simple visual bar summaries, recent listings/claims, listing management, status updates and claim review.
- Seed script with 16 realistic campus items; safe to run repeatedly.
- Environment-based admin account creation — registration always creates regular users.

## Project structure

```
LostAndFound/
├── server.js                       # Express app entry point
├── package.json
├── .env.example
├── .gitignore
├── README.md
├── uploads/                        # Multer uploads (gitignored except .gitkeep)
│   └── .gitkeep
├── server/
│   ├── config/db.js                # MongoDB connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Item.js
│   │   └── Claim.js
│   ├── middleware/
│   │   ├── auth.js                 # protect, optionalAuth, requireAdmin
│   │   ├── upload.js               # Multer configuration
│   │   ├── validate.js             # Input validation
│   │   └── errorHandler.js         # Central API error handling
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── itemController.js
│   │   ├── claimController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── itemRoutes.js
│   │   ├── claimRoutes.js
│   │   └── adminRoutes.js
│   ├── seeds/
│   │   ├── seed.js                 # Sample items + demo users
│   │   └── seedAdmin.js            # Admin account from environment variables
│   └── utils/
│       ├── asyncHandler.js
│       └── token.js
└── public/
    ├── index.html                  # Homepage
    ├── browse.html                 # Browse + filters
    ├── item.html                   # Item details + claim form
    ├── report.html                 # Report / edit listing
    ├── login.html
    ├── register.html
    ├── dashboard.html              # Protected user dashboard
    ├── admin.html                  # Protected admin dashboard
    ├── css/style.css               # Shared design system
    ├── js/
    │   ├── api.js                  # Fetch wrapper
    │   ├── auth.js                 # Session state and guards
    │   ├── ui.js                   # Shared navbar, footer and render helpers
    │   ├── home.js
    │   ├── browse.js
    │   ├── item.js
    │   ├── report.js
    │   ├── login.js
    │   ├── register.js
    │   ├── dashboard.js
    │   └── admin.js
    └── assets/                     # Existing project images
```

## Installation

Requirements: Node.js 18+ and MongoDB (local server or MongoDB Atlas).

```bash
npm install
```

Copy the environment template and edit it:

```bash
copy .env.example .env        # Windows Command Prompt / PowerShell works too
# or
cp .env.example .env          # macOS/Linux
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port, default `5000`. |
| `MONGODB_URI` | MongoDB connection string. |
| `JWT_SECRET` | Long random string used to sign session tokens. Change it before sharing the project. |
| `NODE_ENV` | `development` locally; `production` enables the secure cookie flag. |
| `CORS_ORIGIN` | Comma-separated allowed origins for credentialed requests. |
| `ADMIN_EMAIL` | Email used by `npm run seed:admin`. |
| `ADMIN_PASSWORD` | Admin password (8+ characters) used by `npm run seed:admin`. |
| `ADMIN_NAME` | Optional display name for the seeded admin. |
| `SEED_DEMO_PASSWORD` | Password for the two sample accounts created by `npm run seed`. |

Never commit `.env`. It is listed in `.gitignore`.

### Connecting MongoDB

**Local MongoDB Community Server**

1. Install MongoDB and start the `MongoDB Server` service (or run `mongod`).
2. Keep the default connection string:
   `MONGODB_URI=mongodb://127.0.0.1:27017/found_portal`
3. The database and collections are created automatically on first write.

**MongoDB Atlas**

1. Create a cluster and a database user.
2. Allow your IP address in Network Access.
3. Paste the connection string into `MONGODB_URI`, including the database name, for example:
   `mongodb+srv://USER:PASSWORD@cluster.example.mongodb.net/found_portal`

### Inspecting data with MongoDB Compass

1. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
2. Open the `found_portal` database.
3. Inspect `users`, `items` and `claims`. To check a login, run `db.users.find({ email: "demo@found.local" })` in Compass's filter bar.
4. Passwords are bcrypt hashes such as `$2b$12$...`, so the original password is never visible. Login verification is done by the app, not by reading the hash.

### Seed sample data

```bash
npm run seed
```

This inserts 16 realistic LOST/FOUND items across campus locations (several using the supplied images) and creates two normal demo users:

- `demo@found.local`
- `finder@found.local`

Both use `SEED_DEMO_PASSWORD` (default `CampusDemo2026!`). The script uses upserts, so running it again will not duplicate the sample listings.

### Create the admin account

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optionally `ADMIN_NAME` in `.env`, then run:

```bash
npm run seed:admin
```

The script creates the account or upgrades the existing account with that email to `role: admin` and hashes its password with bcrypt. There is no admin checkbox in public registration. Log in with these credentials to access `/admin.html`.

### Start the application

```bash
npm start          # http://localhost:5000
npm run dev        # uses Node's built-in --watch for auto-reload
```

## Pages

| Page | Access | Purpose |
| --- | --- | --- |
| `index.html` | Public | Hero, search, recent items, How It Works. |
| `browse.html` | Public | Filters and date sorting. |
| `item.html?id=...` | Public | Details; login required to claim. |
| `report.html` / `report.html?edit=id` | User | Create or edit a listing. |
| `login.html`, `register.html`, `forgot.html` | Public | Authentication and reset guidance. |
| `dashboard.html` | User/Admin | Personal listings and claims. |
| `admin.html` | Admin only | Statistics and management. |

## API endpoints

Base URL: `http://localhost:5000/api`. All responses are JSON. Errors use `{ "message": "..." }` with a suitable HTTP status code.

Authentication is a cookie named `found_token` set on login/registration. For Postman, either keep the cookies in Postman's cookie jar or copy the `token` field from the login/register response and send `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Auth | Request body |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | `{ "name": "...", "email": "...", "password": "8+ chars" }` — always creates a normal user. |
| POST | `/auth/login` | No | `{ "email": "...", "password": "..." }` |
| POST | `/auth/logout` | No | None; clears the cookie. |
| GET | `/auth/me` | Yes | None; returns the current user. |

### Items

| Method | Endpoint | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/items` | No | Query: `q`, `category`, `location`, `type=LOST\|FOUND`, `sort=newest\|oldest`, `page`, `limit`. Returns `{ items, total, page, pages, sort }`. |
| GET | `/items/recent` | No | Latest 6 listings for the homepage. Optional `type=LOST\|FOUND` filters them. |
| GET | `/items/mine` | Yes | Listings owned by the logged-in user. |
| GET | `/items/:id` | No | Single item with owner name. |
| POST | `/items` | Yes | `multipart/form-data`: `title`, `category`, `description`, `type`, `location`, `date` (YYYY-MM-DD), optional `image` file. |
| PUT | `/items/:id` | Owner or admin | Same multipart fields as POST. |
| PATCH | `/items/:id/status` | Owner or admin | `{ "status": "Active\|Claimed\|Resolved" }` |
| DELETE | `/items/:id` | Owner or admin | Deletes listing and its claims. |

Allowed categories: Electronics, Books, Keys, Clothing, Bags, Accessories, Documents, Other.
Allowed locations: Library, Academic Block, Canteen, Hostel, Sports Ground, Lecture Hall, Parking Area, Other.

### Claims

| Method | Endpoint | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/claims` | Yes | `{ "itemId": "<24-hex-id>", "message": "10+ chars", "details": "5+ chars" }`. Own listings are rejected and duplicate active claims are blocked. |
| GET | `/claims/mine` | Yes | Claims submitted by the current user. |
| GET | `/claims/received` | Yes | Claims on listings owned by the current user. |
| GET | `/claims/all` | Yes | All claims (additional listing endpoint). |
| GET | `/claims/:id` | Claimant, owner or admin | Full claim details; includes `contact` (both users' emails) only when the claim is Approved or Completed. |
| PATCH | `/claims/:id/status` | Owner or admin | `{ "status": "Pending\|Approved\|Rejected\|Completed" }`. Approving rejects other pending claims on the item; completing resolves the item. |
| DELETE | `/claims/:id` | Claimant (Pending) or admin | Withdraw a claim. |

### Admin

| Method | Endpoint | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/admin/stats` | Admin | Counts, breakdowns, recent listings and claims. |
| GET | `/admin/items?limit=50&status=all` | Admin | All listings including resolved ones; supports the same filters as `/items`. |
| PATCH | `/admin/items/:id/status` | Admin | `{ "status": "Active\|Claimed\|Resolved" }` |
| DELETE | `/admin/items/:id` | Admin | Remove any listing. |
| GET | `/admin/claims` | Admin | All claims with populated item and user names. |
| PATCH | `/admin/claims/:id/status` | Admin | `{ "status": "Pending\|Approved\|Rejected\|Completed" }` |

## Deploy to Render

`render.yaml` is included as a Render Blueprint. Before deploying:

1. Push the project to a GitHub repository. `.env` and `node_modules` are ignored.
2. Create a free MongoDB Atlas cluster, a database user, and a database named `found_portal`. Allow Render to connect (for a class demo, `0.0.0.0/0` is the quickest option), then copy the SRV connection string.
3. In Render, choose **New → Blueprint** and connect the repository, or create a Web Service manually with build command `npm install` and start command `npm start`.
4. Add these environment variables in Render:
   `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN=https://<your-service>.onrender.com`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `SEED_DEMO_PASSWORD`.
5. Deploy, then use Render Shell to run `npm run seed` and `npm run seed:admin`.
6. Open the Render URL and test login, reporting, Browse filters, claims and admin access.

Free Render services sleep after inactivity, and the local `uploads/` folder is ephemeral on the free tier—uploaded photos can disappear after a restart. Use Cloudinary or a paid persistent disk if permanent uploads are required.

## Documentation deliverables

| File | Purpose |
| --- | --- |
| `docs/Campus_Lost_and_Found_Project_Report_Rashmi.docx` | Formatted Word report for Rashmi with cover page, screenshot placeholder boxes and test tables. Insert screenshots, roll/section details and update the TOC before exporting to PDF. |
| `docs/Campus_Lost_and_Found_Project_Report.docx` | Earlier Word report version; use the Rashmi version above. |
| `docs/FOUND_Project_Report.md` | Full Sai University project report draft with abstract, system diagrams, implementation, genuine results and AI-use disclosure. Fill in student/faculty details and export to PDF. |
| `docs/Postman_Testing_Pack.md` | 14 API test cases, claim workflow notes and instructions for capturing Postman evidence. |
| `postman/FOUND.postman_collection.json` | Importable Postman collection with auth token scripts and grouped Auth/Items/Claims/Admin requests. |
| `docs/postman-reports/` | Newman run evidence: 24 requests, 25 assertions, 0 failures. Open `RESULTS.md` for the readable table. |
| `docs/screenshots/` | Ten real screenshots captured from the running app, including a 390 × 844 mobile viewport and reset guidance. |

The Postman collection uses `http://localhost:5000/api` by default. Run **Auth → Login user** first to populate the `token` variable and **Auth → Login admin** for admin requests. If `testcase@found.local` already exists from a previous run, change the register request to a new email.

## Security notes

- Passwords are hashed with bcrypt (cost 12) and never stored in plain text. The password field is excluded from normal queries.
- JWTs are signed with `JWT_SECRET`. Cookies are httpOnly and `sameSite=lax`; `secure` is enabled when `NODE_ENV=production`.
- Every write route checks authentication. Item/claim modifications check ownership or the admin role.
- Emails are never public: claim detail responses reveal both parties' emails only after a claim is approved, and only to those parties or an admin.
- Input is trimmed, length-limited and validated on the server; output is escaped in the browser.
- Uploads accept only JPG/PNG/WEBP/GIF, max 5 MB, with generated filenames. Uploaded files are ignored by Git.
- Database credentials and secrets are read from `.env` only.

## Manual verification checklist

Before submission, verify in the browser and Postman:

1. Start MongoDB, run `npm run seed`, run `npm run seed:admin`, then `npm start`.
2. Homepage cards load from MongoDB; search bar opens Browse with the keyword applied.
3. Register, log in, log out and confirm protected pages redirect when logged out.
4. Create a report with and without an image; edit and delete it from the dashboard.
5. Browse filters (keyword, category, location, type), clear filters and both date sort options against real records.
6. Log in as the second demo user, claim a listing, then log in as the listing owner and approve/reject/complete the claim.
7. Confirm users cannot edit/delete another user's listing or review claims on someone else's listings.
8. Log in as the seeded admin and check stats, charts, listing management and claim review.
9. Try invalid uploads and invalid/missing form values; confirm clear error messages.
10. Re-run `npm run seed` and confirm no duplicate sample listings appear.
