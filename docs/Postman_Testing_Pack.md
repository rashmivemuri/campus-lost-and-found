# Postman Testing Pack — FOUND. Campus Lost and Found Portal

This pack contains the API test cases required for the assignment. The companion file `../postman/FOUND.postman_collection.json` can be imported directly into Postman.

**Testing status:** I ran this exact collection with Newman, Postman's official command-line runner, against the running app. All 24 requests and 25 assertions passed; the machine-readable evidence is in `postman-reports/newman-results.json` and a readable table is in `postman-reports/RESULTS.md`. Postman **GUI screenshots** still need to be captured by you, because they must show your own Postman window for submission.

## Setup

1. Start the app: `npm start` (MongoDB must be running).
2. Open Postman → **Import** → select `postman/FOUND.postman_collection.json`.
3. In the collection variables, keep `baseUrl = http://localhost:5000/api`.
4. Run the **Auth** folder first: **Login demo user** stores `token`, **Login owner (finder)** stores `ownerToken`, **Login admin** stores `adminToken`, and **Login normal user** stores `normalToken`.
5. Run the remaining folders in order: Items → Claims → Admin.

## Automated run already completed

```bash
npx --yes newman@6 run postman/FOUND.postman_collection.json --env-var "baseUrl=http://localhost:5001/api" --reporters cli,json --reporter-json-export docs/postman-reports/newman-results.json
```

Result: **25 assertions, 0 failed, 24 requests**. See `postman-reports/RESULTS.md` for the full request-by-request table.

## Test cases

| Test ID | Request | Input / Notes | Expected | Actual result observed |
| --- | --- | --- | --- | --- |
| TC-01 | `GET {{baseUrl}}/items/recent` | None | 200, 6 items | 200, 6 items, first image `/assets/keys.jpeg` |
| TC-02 | `POST {{baseUrl}}/auth/register` | `{ "name":"Test Student", "email":"testcase@found.local", "password":"TestCase2026!" }` | 201, role user, token | 201, `role=user` |
| TC-03 | `POST {{baseUrl}}/auth/login` | Wrong password | 401 | `Incorrect email or password.` |
| TC-04 | `GET {{baseUrl}}/items/mine` | No Authorization header | 401 | `Please log in to continue.` |
| TC-05 | `POST {{baseUrl}}/items` | Invalid title, category and description; Bearer token | 400 with all errors | `Item name must be at least 3 characters. Choose a valid category. Description must be at least 10 characters.` |
| TC-06 | `POST {{baseUrl}}/items` | multipart form-data with title/category/description/type/location/date and image file | 201, upload path | 201, `/uploads/item-...jpeg` |
| TC-07 | `GET {{baseUrl}}/items?sort=newest` and `?sort=oldest` | Compare first item | Different order | Newest: `Brown Leather Wallet`; oldest: `Lab Coat` |
| TC-08 | `POST {{baseUrl}}/claims` on own listing | Use your own item id | 400 | `You cannot claim your own listing.` |
| TC-09 | `POST {{baseUrl}}/claims` as another user | Valid itemId, message, details | 201 Pending | 201, status `Pending` |
| TC-10 | `PATCH {{baseUrl}}/claims/{{claimId}}/status` as owner | `{ "status":"Approved" }` | 200 Approved | 200, status `Approved` |
| TC-11 | `GET {{baseUrl}}/claims/{{claimId}}` as claimant after approval | Bearer claimant token | Contact emails returned | Owner and claimant emails returned |
| TC-12 | `GET {{baseUrl}}/admin/stats` as normal user | Bearer normal token | 403 | `Administrator access required.` |
| TC-13 | `GET {{baseUrl}}/admin/stats` as admin | Bearer admin token | 200 with counts | 200 with users/items/claims counts |
| TC-14 | `POST {{baseUrl}}/auth/logout`, then `GET {{baseUrl}}/auth/me` | Use same browser/cookie context | 401 on `/me` | `Please log in to continue.` |

## Claim workflow in the browser

1. Log in as `finder@found.local` / `CampusDemo2026!` and make sure an item exists under that account (for example, **Brown Leather Wallet** or **Lab Coat**).
2. Log out. Log in as `demo@found.local` / `CampusDemo2026!`.
3. Open Browse, click a listing owned by **Meera Iyer** that you have not already claimed, then use the **Claim this item** form.
4. Log out. Log in as `finder@found.local` and open **Dashboard → Claims received**. Use **Approve** or **Reject**.
5. Log in again as `demo@found.local` and open **Dashboard → Submitted claims**. Approved claims show a **Contact details** button.

A claim form is intentionally absent when: the item is your own listing, you already have an active claim on it, or the item status is Resolved. This is correct behaviour, not a bug.

## What to capture as evidence

- Postman request + response screenshot for at least eight cases above.
- At least one success case, one validation error, one unauthorized case and one update case.
- A browser screenshot of a Pending claim and one of an Approved claim with contact details.
