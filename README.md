# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

## Project Overview
SwiftParcel is a full-stack courier booking and tracking platform built for **ITUE301: Advanced Web Development Frameworks (Set A)**. It replaces manual phone/spreadsheet parcel tracking with role-based customer booking, parcel status tracking, operational hub management, in-memory response caching, and non-blocking event-driven notifications.

## Technology Stack
- **Frontend**: React 19, Vite 8, React Router v7, Axios
- **Backend**: Node.js, Express 4
- **Database**: MongoDB + Mongoose 8
- **Auth & Security**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Performance & Async**: `node-cache` (in-memory caching), Node.js `EventEmitter`

## Folder Structure
```text
swiftparcel-exam/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection via MONGO_URI
│   ├── events/
│   │   └── parcelEvents.js            # Custom EventEmitter subclass singleton
│   ├── listeners/
│   │   └── notificationListener.js    # Async 2s simulated SMS listener on 'parcel-booked'
│   ├── middleware/
│   │   ├── authGuard.js               # Bearer JWT verification (attaches req.user = { id, role })
│   │   ├── authorize.js               # Role-based access control (403)
│   │   ├── errorHandler.js            # 404 & global Mongoose/HTTP error mapper
│   │   ├── requestLogger.js           # Global res.on('finish') logger
│   │   └── validateParcel.js          # Pre-DB POST /api/v1/parcels body validation
│   ├── models/
│   │   ├── Customer.js                # Customer schema + bcrypt pre-save hook
│   │   ├── Hub.js                     # Hub schema + 6-digit pincode validation
│   │   └── Parcel.js                  # Parcel schema + charge calculation + compound index
│   ├── routes/
│   │   ├── authRoutes.js              # /api/v1/auth/register, /api/v1/auth/login
│   │   ├── hubRoutes.js               # /api/v1/hubs, /api/v1/hubs/:id (with node-cache)
│   │   └── parcelRoutes.js            # /api/v1/parcels, /my, /:id/cancel, /:id/status
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                        # Seeds 4 hubs (1 non-operational) + agent account
│   └── server.js                      # Express entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx             # React Router Link navigation bar
│   │   │   ├── ParcelCard.jsx         # Presentational card with status badge, EXPRESS tag, Cancel
│   │   │   └── ProtectedRoute.jsx     # Auth & role route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Global { customer, token, role } + login/logout
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx         # Lazy-loaded agent view (/agent)
│   │   │   ├── BookParcelPage.jsx     # Controlled parcel booking form (/book)
│   │   │   ├── LoginPage.jsx          # Public login page (/)
│   │   │   └── MyParcelsPage.jsx      # Customer parcel list, status filter, cancel (/my-parcels)
│   │   ├── App.jsx                    # Router + React.lazy/Suspense
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## MongoDB Setup
1. Ensure MongoDB is running locally on `127.0.0.1:27017` (or configure MongoDB Atlas SRV URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=swiftparcel_jwt_secret_change_in_production
   JWT_EXPIRES_IN=1h
   ```
3. Seed hubs (at least 3 hubs, including one with `isOperational: false`) and the demo agent account:
   ```bash
   cd backend
   node seed.js
   ```

## Demo Login Credentials

**Agent Login**
- Email: `agent@swiftparcel.com`
- Password: `password123`

This is a seeded demo agent account created automatically when you run the backend seed script (`backend/seed.js`), allowing access to `/agent` (`AgentPanel`) and agent-restricted API endpoints (`PATCH /api/v1/hubs/:id`, `PATCH /api/v1/parcels/:id/status`).

**Customer Login**
- Customers can register directly on the Login page (`/`) using **Create a customer account** (`POST /api/v1/auth/register`) and sign in immediately with the `customer` role.

## Installation & Run Instructions

### Backend
```bash
cd backend
npm install
node server.js
# or: npm start
```
The API listens on `http://localhost:5000` with endpoints mounted under `/api/v1/`.

### Frontend
1. Ensure `frontend/.env` exists (based on `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start Vite:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Richardson Maturity Model Level
This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON without HATEOAS hypermedia control links.

## Task 2: Lazy Loading Bundle-Size Comparison
Measured using `npm run build` (`vite v8.4.2`) before and after converting `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle | Gzip Size | Split `AgentPanel` Chunk | Notes |
| --- | --- | --- | --- | --- |
| **Before lazy loading** (eager import) | `329.57 kB` (`index-DHdBpsG9.js`) | `106.95 kB` | None (`0` chunks) | `AgentPanel` bundled directly into main entry |
| **After lazy loading** (`React.lazy` + `Suspense`) | `331.05 kB` (`index-D9VjsBqR.js`) | `107.60 kB` | `0.74 kB` (`AgentPanel-DD7sBMTa.js`, gzip `0.44 kB`) | Main bundle includes Vite preload helper; `/agent` code loads on demand |

## Task 5: Cache `MISS` / `HIT` Response-Time Evidence (`GET /api/v1/hubs`)
Measured against `http://127.0.0.1:5000/api/v1/hubs` (with `PATCH /api/v1/hubs/:id` invalidating `'hubs:all'` before each `MISS`):

| Run | Cache `MISS` (ms) | Cache `HIT` (ms) |
| --- | --- | --- |
| Run 1 | `6.52` | `3.61` |
| Run 2 | `4.43` | `2.63` |
| Run 3 | `4.10` | `2.62` |
| **Average** | **`5.02 ms`** | **`2.95 ms`** |

*(Corresponding server-side `requestLogger` execution times averaged `3.17 ms` for `MISS` vs `0.90 ms` for `HIT`.)*

**Interpretation:** Cache hits skip the MongoDB query and Mongoose serialization by serving `'hubs:all'` directly from process memory, reducing average end-to-end latency by ~41% (`5.02 ms` → `2.95 ms`) and server processing time by ~72% (`3.17 ms` → `0.90 ms`).

## Task 5: Scaling Analysis (3 Instances Behind a Load Balancer)
Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance holds isolated local memory rather than shared state. When an agent updates a hub on Instance A, Instances B and C continue serving stale `'hubs:all'` entries until their 60s TTL expires, and `EventEmitter` notifications run inside the request process (and are lost if that instance crashes). To preserve stateless horizontal scaling, replace `node-cache` with a shared external **Redis** cache (centralized `GET`/`DEL` across all replicas) and replace the in-process `EventEmitter` with a durable message broker such as **RabbitMQ** or **Kafka** consumed by separate worker processes.
