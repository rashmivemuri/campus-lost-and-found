
These results were produced by running the provided Postman collection with Newman, Postman's official command-line runner. The run used a local app instance on port `5001`.

Command:

```bash
npx --yes newman@6 run postman/FOUND.postman_collection.json --env-var "baseUrl=http://localhost:5001/api" --reporters cli,json --reporter-json-export docs/postman-reports/newman-results.json
```

Run time: 2026-11-30 15:53:52 +05:30

Summary: 25 assertions, 0 failed, 24 requests.

| Request | Method | URL | Status | Result |
| --- | --- | --- | --- | --- |
| Register user | POST | `http://localhost:5001/api/auth/register` | 409 | PASS |
| Login demo user | POST | `http://localhost:5001/api/auth/login` | 200 | PASS |
| Login owner (finder) | POST | `http://localhost:5001/api/auth/login` | 200 | PASS |
| Login admin | POST | `http://localhost:5001/api/auth/login` | 200 | PASS |
| Register normal user | POST | `http://localhost:5001/api/auth/register` | 409 | PASS |
| Login normal user | POST | `http://localhost:5001/api/auth/login` | 200 | PASS |
| Current user | GET | `http://localhost:5001/api/auth/me` | 200 | PASS |
| Recent items | GET | `http://localhost:5001/api/items/recent` | 200 | PASS |
| Browse with filters and date sorting | GET | `http://localhost:5001/api/items?q=keys&category=Keys&type=LOST&sort=oldest&limit=10` | 200 | PASS |
| Create report as demo user | POST | `http://localhost:5001/api/items` | 201 | PASS |
| Create report as owner | POST | `http://localhost:5001/api/items` | 201 | PASS |
| My items | GET | `http://localhost:5001/api/items/mine` | 200 | PASS |
| Update demo item status | PATCH | `http://localhost:5001/api/items/6b0d4ebb29cf6cab86f429cb/status` | 200 | PASS |
| Self-claim rejected | POST | `http://localhost:5001/api/claims` | 400 | PASS |
| Submit claim on owner item | POST | `http://localhost:5001/api/claims` | 201 | PASS |
| My submitted claims | GET | `http://localhost:5001/api/claims/mine` | 200 | PASS |
| Claims received | GET | `http://localhost:5001/api/claims/received` | 200 | PASS |
| Approve claim as owner | PATCH | `http://localhost:5001/api/claims/6b0d4ebc29cf6cab86f429db/status` | 200 | PASS |
| Claim detail with contact reveal | GET | `http://localhost:5001/api/claims/6b0d4ebc29cf6cab86f429db` | 200 | PASS |
| Delete demo item | DELETE | `http://localhost:5001/api/items/6b0d4ebb29cf6cab86f429cb` | 200 | PASS |
| Admin statistics | GET | `http://localhost:5001/api/admin/stats` | 200 | PASS |
| Admin listings | GET | `http://localhost:5001/api/admin/items?limit=50&status=all` | 200 | PASS |
| Admin claims | GET | `http://localhost:5001/api/admin/claims` | 200 | PASS |
| Unauthorized admin request | GET | `http://localhost:5001/api/admin/stats` | 403 | PASS |

Raw machine-readable output: `newman-results.json`.

