# PROJECT REPORT

## FOUND. — Campus Lost and Found Portal

![FOUND. homepage](screenshots/01-home.png)

*Figure 0: Actual homepage of the FOUND. portal showing the hero, search bar, recently reported items and reporting actions.*

Submitted in partial fulfilment of the requirements for the Bachelor of Technology (B.Tech) – Third Semester, Web Technology and Internet Programming.

**Submitted by**  
Student Name(s): ___________________________________  
Roll Number(s): ____________________________________  
Section / Group: ____________________________________

**Submitted to**  
Faculty Name: ______________________________________  
Department: School of Computing and Data Science  
SAI University, School of Computing and Data Science  
B.Tech Computer Science | Academic Year 2026–2027  
Academic Session: 2026–2027

---

## CERTIFICATE

This is to certify that the project report entitled **“FOUND. — Campus Lost and Found Portal”** has been prepared and submitted by the student(s) named above of B.Tech Third Semester as part of the Full Stack Development / Web Technology and Internet Programming course. The work presented in this report is based on a full-stack application developed using HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js and MongoDB.

Faculty Signature: ___________________________  
Name: ______________________________________  
Date: _______________________________________

---

## DECLARATION

I/We hereby declare that the project entitled **“FOUND. — Campus Lost and Found Portal”** is my/our own work, completed as part of the Web Technology and Internet Programming course. The information, documentation and open-source materials used in preparing this report and the application have been acknowledged in the References section. I/We understand that copying another student's work or presenting work that is not my/our own is not permitted.

Student Signature(s): _______________________________  
Date: _____________________________________________

---

## ACKNOWLEDGEMENT

I/We express sincere gratitude to the course faculty, the School of Computing and Data Science, SAI University, and everyone who provided guidance during the development of this project. I/We thank the teaching staff for clarifying the requirements and the classmates and friends who tested the portal and offered useful feedback. I/We also acknowledge the open-source community whose documentation made the technologies used in this project accessible.

________________________________________________________________________________  
________________________________________________________________________________  
________________________________________________________________________________

---

## ABSTRACT

FOUND. is a responsive, database-driven campus lost and found portal built to reduce the difficulty of reuniting students with misplaced belongings. The problem addressed is simple: students lose items such as keys, earbuds and notebooks on campus, while other students find them without any reliable way to contact the owner. Traditional noticeboards and social-media posts are disorganised and expose personal contact information. FOUND. provides a single portal where a student can report a lost or found item, browse and filter all reports, and submit a private claim with identifying details. The listing owner reviews the claim and may approve, reject or complete it; contact details are revealed only after approval. A separate administrator account manages listings, reviews claims and views statistics. The application uses a warm editorial design with HTML5, CSS3 and Vanilla JavaScript on the frontend, and Node.js, Express.js, REST APIs, MongoDB and Mongoose on the backend. Authentication uses bcrypt password hashing and a signed JWT stored in an httpOnly cookie. Multer handles optional image uploads, and dotenv keeps configuration out of source code. The completed system supports full CRUD operations, protected routes, role-based authorization, ownership checks, keyword/category/location/type filters and date sorting. Sixteen seeded sample records demonstrate the application immediately after installation. The outcome is a working full-stack project suitable for individual demonstration and viva.

---

## TABLE OF CONTENTS

| Chapter / Section | Page No. |
| --- | --- |
| Certificate | _ |
| Declaration | _ |
| Acknowledgement | _ |
| Abstract | _ |
| 1. Introduction | _ |
| 2. Objectives and Scope | _ |
| 3. Hardware and Software Requirements | _ |
| 4. Technologies Used | _ |
| 5. System Design and Architecture | _ |
| 6. Implementation | _ |
| 7. Screenshots and Results | _ |
| 8. Testing | _ |
| 9. Conclusion and Future Scope | _ |
| 10. References | _ |
| AI Use Disclosure | _ |
| Final Submission Checklist | _ |

*Page numbers should be inserted after the report is formatted and exported to PDF.*

---

# CHAPTER 1: INTRODUCTION

## 1.1 Project Overview

FOUND. is a campus lost and found portal for students. A user who loses an item creates a **LOST** report with the item name, category, description, location, date and an optional photograph. A user who finds an item creates a **FOUND** report. All reports are stored in MongoDB and displayed on the homepage and Browse page. Visitors can search by keyword and filter by category, location and listing type. They can also sort reports by date, newest first or oldest first.

A user who believes a listing matches their belongings cannot see the other person's contact information. Instead, they submit a **claim** containing an explanation and identifying details. The listing owner reviews the claim in the dashboard and approves, rejects or completes it. The claimant tracks the same status from their own dashboard. Once a claim is approved, both users can reveal each other's email address through the claim detail view and arrange a safe return. Administrators have a separate dashboard with totals, simple visual summaries, listing management and claim review.

## 1.2 Problem Statement

On a busy campus, personal items are frequently misplaced in libraries, lecture halls, canteens and hostels. Students who find items often have no dependable way to locate the owner, while students who lose items repeatedly check noticeboards or social media groups. Existing informal methods are scattered, difficult to search and may expose phone numbers or hostel addresses publicly. There is a need for one organised portal where reports can be published, searched and filtered, and where contact details remain private until a claim is verified.

## 1.3 Project Scope

The current version includes a responsive homepage, registration and login, report creation/editing/deletion, image upload, Browse with filters and date sorting, item details, the claim workflow, a user dashboard, an admin dashboard, seeded sample data and documented REST APIs. It is a local full-stack application that runs with `npm start` and a MongoDB connection.

Out of scope: email/SMS notifications, real-time chat, automatic image recognition, multi-campus support, mobile application, production deployment credentials and public hosting configuration. These are listed as future work in Chapter 9.

---

# CHAPTER 2: OBJECTIVES AND SCOPE

## 2.1 Objectives

1. Preserve and improve the existing editorial homepage design while extending it into a working full-stack application.
2. Implement user registration, login and logout using bcrypt hashing and token-based sessions.
3. Create MongoDB models for users, items and claims with validation, timestamps and references.
4. Implement CRUD operations for item listings with ownership-based authorization.
5. Implement keyword search, category/location/type filters and date sorting as the additional feature.
6. Implement a private claim workflow with Pending, Approved, Rejected and Completed statuses.
7. Provide separate user and administrator dashboards with statistics and management actions.
8. Document all API endpoints for manual testing.

## 2.2 Intended Users

- **Visitor:** browses the homepage and listings, searches and views item details. Must log in to claim or report.
- **Registered user:** reports lost/found items, edits and deletes own listings, submits claims, tracks received and submitted claims.
- **Listing owner/finder:** approves, rejects or completes claims received on their listings.
- **Administrator:** views totals and visual summaries, manages all listings and claims, updates item status, and reviews claims. Admin accounts are created through an environment-variable seed script, not public registration.

## 2.3 Main Features

| Feature | Description |
| --- | --- |
| Homepage | Hero, search field, LOST/FOUND quick tabs, recent MongoDB records, How It Works, footer. |
| Authentication | Register, login, logout, bcrypt hashing, JWT httpOnly cookie, protected routes. |
| Reports | Lost/found form with image upload, edit, delete, status update. |
| Browse | Keyword, category, location, type filters, clear filters, pagination and date sorting. |
| Claims | Private claim submission, owner review, status tracking, contact reveal after approval. |
| User dashboard | My lost items, my found items, submitted claims, received claims. |
| Admin dashboard | User/listing/claim counts, bar summaries, recent activity, management tables. |
| Seed data | 16 realistic sample items, several using the supplied image assets. |

---

# CHAPTER 3: HARDWARE AND SOFTWARE REQUIREMENTS

## 3.1 Hardware Requirements

- Laptop or desktop computer with a modern processor (Intel Core i5 / Ryzen 5 or equivalent recommended).
- Minimum 4 GB RAM; 8 GB recommended for running Node.js, MongoDB and a browser together.
- Internet connection for installing npm packages and, optionally, for MongoDB Atlas.
- Web browser with JavaScript enabled (Google Chrome or Microsoft Edge used for verification).

## 3.2 Software Requirements

- Operating system: Windows 11 (development environment used here); the project also runs on macOS/Linux.
- Node.js 18 or newer (Node 24 used during development).
- npm package manager.
- MongoDB Community Server running locally, or a MongoDB Atlas cluster.
- Code editor such as Visual Studio Code.
- Google Chrome / Microsoft Edge for browser testing.
- MongoDB Compass or `mongosh` for inspecting database records.
- Postman for the API test cases documented separately in `Postman_Testing_Pack.md`.

## 3.3 Functional and Non-functional Requirements

**Functional:** users can register, log in and log out; authenticated users can create, read, update and delete their own listings; all visitors can browse and filter listings; authenticated non-owners can submit claims; owners/admins can update claim status; admins can view statistics and manage data; the seed script inserts sample records without duplicates.

**Non-functional:** responsive layout on mobile/tablet/desktop; readable editorial typography; server-side validation and clear error messages; password hashing; role and ownership checks; file type and size restrictions for uploads; environment variables for secrets; central error handling; data persisted in MongoDB.

---

# CHAPTER 4: TECHNOLOGIES USED

## 4.1 Frontend Technologies

HTML5 provides semantic structure for eight pages. CSS3 implements the design system: cream background, espresso text, terracotta actions, taupe borders and white cards. Responsive breakpoints handle tablets and mobile phones. Vanilla JavaScript ES6+ is organised as modules (`api.js`, `auth.js`, `ui.js` and page scripts). `fetch()` communicates with REST APIs, and DOM manipulation renders cards, tables, dashboards and messages.

## 4.2 Backend Technologies

Node.js runs the Express.js server. Express middleware handles JSON parsing, cookies, CORS, static files, authentication, validation, uploads and errors. Controllers contain business logic; routes define RESTful endpoints. Async/await is used for all database operations. JSON Web Tokens are signed and stored in an httpOnly cookie; bearer tokens are also accepted for API clients.

## 4.3 Database

MongoDB stores three collections:

- `users`: name, email, bcrypt password hash, role and timestamps.
- `items`: title, category, description, type, location, date, image, status, owner reference and timestamps.
- `claims`: item, claimant and owner references, explanation, identifying details, status, reviewed date and timestamps.

Mongoose provides schemas, validation, references and indexes. Text and single-field indexes support search and filtering.

## 4.4 Development Tools and Libraries

| Package / Tool | Purpose |
| --- | --- |
| `express` | HTTP server and routing |
| `mongoose` | MongoDB object modelling and queries |
| `bcrypt` | Password hashing |
| `jsonwebtoken` | Signed session tokens |
| `cookie-parser` | Reading httpOnly session cookie |
| `cors` | Controlled cross-origin requests with credentials |
| `multer` | Safe multipart image uploads |
| `dotenv` | Environment variable configuration |
| `nodemon` | Not used in the final version; Node `--watch` is used for development |
| Chrome headless | Used to capture the actual screenshots in Chapter 7 |

---

# CHAPTER 5: SYSTEM DESIGN AND ARCHITECTURE

## 5.1 System Architecture

```mermaid
flowchart LR
    U[Browser: HTML / CSS / JS modules] -->|Fetch API + cookie| E[Express.js REST API]
    E -->|Mongoose queries| M[(MongoDB)]
    E -->|Static files| U
    E -->|Multer upload| F[(uploads/)]
    A[Admin user] --> U
```

The browser sends requests to the Express API. Public endpoints are open; protected endpoints verify the JWT cookie or bearer token. The API reads and writes MongoDB through Mongoose models. Uploaded images are saved in the local `uploads/` folder and served as static files.

## 5.2 Data Flow / Workflow

```mermaid
flowchart TD
    A[Visitor reports or browses] --> B{Authenticated?}
    B -- No --> C[Login / Register]
    C --> D[Session cookie issued]
    B -- Yes --> E[Create item or browse listings]
    E --> F[Open item details]
    F --> G{Is owner?}
    G -- Yes --> H[Manage listing / review claims]
    G -- No --> I[Submit claim with details]
    I --> J[Claim Pending]
    J --> K[Owner approves or rejects]
    K -- Approved --> L[Contact details revealed / Complete]
    K -- Rejected --> M[Claimant may submit a new claim]
```

## 5.3 Database Design

```mermaid
erDiagram
    USER ||--o{ ITEM : owns
    USER ||--o{ CLAIM : submits
    ITEM ||--o{ CLAIM : receives
    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        date createdAt
        date updatedAt
    }
    ITEM {
        ObjectId _id PK
        string title
        string category
        string description
        string type
        string location
        date date
        string image
        string status
        ObjectId owner FK
        date createdAt
    }
    CLAIM {
        ObjectId _id PK
        ObjectId item FK
        ObjectId claimant FK
        ObjectId owner FK
        string message
        string details
        string status
        date reviewedAt
        date createdAt
    }
```

Important fields: `type` is LOST or FOUND; `item.status` is Active, Claimed or Resolved; `claim.status` is Pending, Approved, Rejected or Completed. The `owner` field is duplicated on Claim so that received claims can be queried efficiently. Indexes exist on item date, type, category, location and text fields, and on claim owner, claimant, item and status.

## 5.4 Module Description

- **Auth module:** registration, login, logout, current-user lookup and role checks.
- **Item module:** listing queries, filters, sorting, CRUD, status updates and ownership checks.
- **Claim module:** claim creation, duplicate/self-claim prevention, status transitions and contact reveal.
- **Admin module:** aggregate statistics, recent activity, management endpoints.
- **Upload module:** Multer disk storage with MIME/extension/size restrictions.
- **UI module:** shared navigation, footer, cards, badges, toast messages and HTML escaping helpers.

---

# CHAPTER 6: IMPLEMENTATION

## 6.1 Frontend Implementation

Eight HTML pages share one stylesheet and a JavaScript-generated navbar/footer. `home.js` loads six recent items and offers All/Lost/Found chips. `browse.js` reads URL parameters, applies filters and sorting, and supports pagination. `item.js` renders details and the correct claim or owner controls. `report.js` creates or edits a listing using `FormData`. `login.js` and `register.js` handle authentication. `dashboard.js` and `admin.js` render tables and action buttons. All dynamic strings are escaped before insertion into HTML.

## 6.2 Backend Implementation

`server.js` mounts middleware and four route groups: `/api/auth`, `/api/items`, `/api/claims` and `/api/admin`. Validation middleware trims and checks incoming values before controllers run. `protect` and `requireAdmin` guard private routes. Controllers use async/await and throw application errors with meaningful status codes. The central error handler normalises Mongoose validation, cast, duplicate-key and Multer errors.

A representative authentication check:

```js
const hashedPassword = await bcrypt.hash(password, 12);
const user = await User.create({ name, email, password: hashedPassword, role: 'user' });
```

A representative ownership check:

```js
if (item.owner.toString() !== user._id.toString() && user.role !== 'admin') {
    throw new AppError('You are not allowed to modify this listing.', 403);
}
```

## 6.3 Database Connectivity

`server/config/db.js` reads `MONGODB_URI` from `.env` and connects with `mongoose.connect()`. Seed scripts use the same connection function. On login/registration the server signs a JWT and sets an httpOnly cookie. The browser sends that cookie automatically with `credentials: 'include'`, so protected API calls identify the user without storing the token in JavaScript.

## 6.4 Key Functionalities

1. **Date sorting:** `/api/items?sort=oldest` sorts by the item's date ascending; `sort=newest` sorts descending. The Browse toolbar and homepage filters use this endpoint.
2. **Claim workflow:** self-claims and duplicate active claims are rejected. Approving a claim rejects other pending claims on the same item and marks the item Claimed. Completing the claim marks the item Resolved. Both users' emails are returned only for Approved/Completed claims and only to the involved parties or an admin.
3. **Image upload:** Multer stores an uploaded image with a generated filename and validates MIME type, extension and 5 MB size limit. Deleting a listing removes its uploaded file.
4. **Admin statistics:** aggregate counts and category/claim-status breakdowns are returned by `/api/admin/stats` and rendered as simple CSS bar summaries.

## 6.5 Deployment Notes

The application is currently configured for local deployment. To deploy: create a MongoDB Atlas cluster, add the connection string to the hosting platform's `MONGODB_URI`, set a strong `JWT_SECRET`, set `NODE_ENV=production`, and start the app with `npm start`. Render/Railway-style Node hosts work without changing code. The public URL should then be entered in `CORS_ORIGIN`.

Deployed application URL: _[to be filled after deploying]_  
GitHub repository URL: _[to be filled after pushing the repository]_

## 6.6 Version Control

The project is Git/GitHub compatible. `.gitignore` excludes `node_modules`, `.env` and uploaded images. Suggested commands:

```bash
git init
git add .
git commit -m "Initial FOUND. campus lost and found portal"
git remote add origin <your-repository-url>
git push -u origin main
```

---

# CHAPTER 7: SCREENSHOTS AND RESULTS

## 7.1 Application Screenshots

All screenshots below were captured from a running instance of the finished application using headless Chrome.

**Figure 7.1 — Homepage with hero, quick LOST/FOUND tabs and recent MongoDB items**

![Homepage](screenshots/01-home.png)

**Figure 7.2 — Browse page with filters, date sorting and cards**

![Browse](screenshots/02-browse.png)

**Figure 7.3 — Item detail page with private claim form**

![Item detail](screenshots/03-item-detail.png)

**Figure 7.4 — Login page**

![Login](screenshots/04-login.png)

**Figure 7.5 — Registration page**

![Register](screenshots/05-register.png)

**Figure 7.6 — User dashboard with listings and claims**

![Dashboard](screenshots/06-dashboard.png)

**Figure 7.7 — Report form**

![Report form](screenshots/07-report-form.png)

**Figure 7.8 — Admin dashboard with statistics and management tables**

![Admin](screenshots/08-admin.png)

**Figure 7.9 — Homepage at a 390 × 844 mobile viewport**

![Mobile homepage](screenshots/09-mobile-home.png)

**Figure 7.10 — Forgot password guidance page**

![Forgot password](screenshots/10-forgot-password.png)

## 7.2 Output and Results

- Submitting a valid report produces `Report published successfully` and the item appears in Browse.
- Invalid form input produces a specific validation message, for example `Item name must be at least 3 characters`.
- Submitting a claim returns status Pending; the owner can approve it; the claimant then sees a contact-details button.
- Attempting to claim your own listing returns `You cannot claim your own listing.`
- A normal user requesting admin statistics receives HTTP 403; an admin receives counts and breakdowns.
- Sorting oldest first returns the seed item `Lab Coat`; sorting newest first returns a recently inserted item.

---

# CHAPTER 8: TESTING

## 8.1 Testing Approach

The application was checked through browser interaction and direct HTTP requests against the running Express server. The provided Postman collection was also executed with Newman, Postman's official command-line runner: 24 requests and 25 assertions passed, with evidence saved in `postman-reports/RESULTS.md` and `postman-reports/newman-results.json`. The table below records results that were actually observed during development. A ready-to-import Postman collection and detailed request instructions are provided in the separate file `Postman_Testing_Pack.md`. The student should import that collection, run it in Postman and capture GUI screenshots as the required Postman evidence.

## 8.2 Test Cases

| Test ID | Test / Input | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | `GET /api/items/recent` | 200 with six recent items | HTTP 200; 6 items; first image `/assets/keys.jpeg` | Pass |
| TC-02 | `POST /api/auth/register` with valid name, email, password | 201, user role `user`, token issued | HTTP 201; role `user` | Pass |
| TC-03 | `POST /api/auth/login` with wrong password | 401 with error message | `Incorrect email or password.` | Pass |
| TC-04 | `GET /api/items/mine` without token | 401 | `Please log in to continue.` | Pass |
| TC-05 | `POST /api/items` with short title and invalid category | 400 validation error | All three validation messages returned | Pass |
| TC-06 | `POST /api/items` multipart with image | 201 and saved upload path | HTTP 201; `/uploads/item-...jpeg` | Pass |
| TC-07a | `GET /api/items?sort=newest` | Newest item first | `Brown Leather Wallet` first | Pass |
| TC-07b | `GET /api/items?sort=oldest` | Oldest item first | `Lab Coat` first | Pass |
| TC-08a | Create listing, then `POST /api/claims` as same user | 400 self-claim rejection | `You cannot claim your own listing.` | Pass |
| TC-08b | Submit claim as another user | 201 Pending claim | HTTP 201; status Pending | Pass |
| TC-08c | Owner `PATCH /api/claims/:id/status` to Approved | 200 Approved | HTTP 200; status Approved | Pass |
| TC-08d | Claimant `GET /api/claims/:id` after approval | Contact emails returned | Owner and claimant emails returned | Pass |
| TC-09a | Normal user `GET /api/admin/stats` | 403 | `Administrator access required.` | Pass |
| TC-09b | Admin `GET /api/admin/stats` | 200 with counts | HTTP 200; users, items and claim counts returned | Pass |
| TC-10 | Logout then `GET /api/auth/me` with cleared cookie | 401 | `Please log in to continue.` | Pass |
| TC-11 | Browser Back after redirect to login | Return to previous public page, not protected page | Browser Back returned to homepage | Pass |

---

# CHAPTER 9: CONCLUSION AND FUTURE SCOPE

## 9.1 Conclusion

FOUND. successfully converts the original static homepage into a complete full-stack application. All major objectives were achieved: database-backed listings, authentication, authorization, CRUD operations, filters, date sorting, a claim workflow, a user dashboard and an admin dashboard. The project demonstrates the specified technologies clearly and keeps the code modular and readable for viva explanation. Working with this project strengthened understanding of REST APIs, Mongoose relationships, middleware, cookies, server-side validation and responsive UI development.

## 9.2 Limitations

- The application is deployed locally; a public cloud URL is not yet configured.
- Uploaded images are stored on the local filesystem rather than a cloud object store.
- Claim coordination reveals email addresses but does not provide an in-app chat.
- Notifications are not sent automatically when a claim status changes.
- Admin accounts require a manual seed step; there is no admin invitation interface.

## 9.3 Future Scope

Realistic future improvements include MongoDB Atlas deployment, cloud image storage, email notifications, in-app messaging, duplicate-item alerts, campus-building filters, a report archive and role-based moderation tools. A mobile-responsive progressive web app could also be added without changing the REST API.

---

# CHAPTER 10: REFERENCES

1. Express.js documentation. https://expressjs.com/ (accessed 29 November 2026).
2. Mongoose documentation. https://mongoosejs.com/docs/ (accessed 29 November 2026).
3. MongoDB documentation. https://www.mongodb.com/docs/ (accessed 29 November 2026).
4. Node.js documentation. https://nodejs.org/en/docs/ (accessed 29 November 2026).
5. MDN Web Docs — Fetch API. https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API (accessed 29 November 2026).
6. MDN Web Docs — JavaScript modules. https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules (accessed 29 November 2026).
7. bcrypt npm package. https://www.npmjs.com/package/bcrypt (accessed 29 November 2026).
8. jsonwebtoken npm package. https://www.npmjs.com/package/jsonwebtoken (accessed 29 November 2026).
9. Multer npm package. https://www.npmjs.com/package/multer (accessed 29 November 2026).
10. dotenv npm package. https://www.npmjs.com/package/dotenv (accessed 29 November 2026).
11. Postman documentation. https://learning.postman.com/docs/ (accessed 29 November 2026).

---

# AI USE DISCLOSURE

An AI coding assistant was used to help generate application code, documentation and this report draft during development. The assistant's output was reviewed against the project requirements, and the application was run and checked locally. The student submitting this report is responsible for reading, understanding and defending all submitted code during the individual demonstration and viva.

---

# FINAL SUBMISSION CHECKLIST

| Item | Check |
| --- | --- |
| Cover page includes project title and student details | Student details to be filled |
| Certificate, declaration and acknowledgement included | Yes |
| Abstract and table of contents included | Yes |
| All chapters completed using the actual project | Yes |
| Architecture / workflow / database diagram included | Yes |
| Actual project screenshots included with captions | Yes |
| Test cases filled with genuine results | Yes, plus Postman pack pending student capture |
| References provided for sources used | Yes |
| Spelling, page numbers and formatting checked | Page numbers to be added after PDF export |
| Final report exported as PDF | To be done after student details are filled |
| GitHub repository link | To be created/pushed by student |
| Deployed application URL | To be configured by student |
| Postman testing evidence | Newman run passed (25/25); GUI screenshots to be captured by student |
