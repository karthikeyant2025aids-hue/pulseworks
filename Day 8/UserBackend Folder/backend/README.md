# User Authentication and Role-Based Access

## Authentication flow

```mermaid
flowchart TD
    A[Register: name, age, email, password, role] --> B{Email already exists?}
    B -- Yes --> C[Return 409: email already registered]
    B -- No --> D[Validate input]
    D --> E[Hash password with bcrypt]
    E --> F[Save user in MongoDB using Mongoose]
    F --> G[Return public user details; never return password]

    H[Login: email and password] --> I[Find user by normalized email]
    I --> J{User found and bcrypt password matches?}
    J -- No --> K[Return 401: invalid credentials]
    J -- Yes --> L[Sign JWT with user ID and role]
    L --> M[Set JWT in HttpOnly cookie]

    M --> N[Request protected route with cookie]
    N --> O[checkrole middleware reads cookie]
    O --> P{JWT valid and not expired?}
    P -- No --> Q[Return 401: authentication required]
    P -- Yes --> R[Set req.auth user ID and role]
    R --> S{Route role requirement satisfied?}
    S -- No --> T[Return 403: insufficient permissions]
    S -- Yes --> U[Identify logged-in user]
    U --> V[Load name, age, email, and role from MongoDB]
    V --> W[Display protected user dashboard]

    X[Logout] --> Y[Clear token cookie]
```

## Project folder structure

```text
UserBackend Folder/
├── backend/
│   ├── config/
│   │   └── cloudinary.js       # Cloudinary configuration
│   ├── middleware/
│   │   ├── checkrole.js        # JWT verification and role authorization
│   │   ├── logger.js           # Request logging
│   │   └── upload.js           # Image upload configuration
│   ├── models/
│   │   └── userModel.js        # Mongoose user schema and model
│   ├── routes/
│   │   ├── authRoutes.js       # Register, login, logout, /me, admin
│   │   └── userRoutes.js       # User CRUD and profile image operations
│   ├── test/
│   │   └── auth.test.js        # Authentication and authorization tests
│   ├── .env                    # Local secrets/configuration; do not commit
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js               # Express app, middleware, MongoDB startup
└── frontend/
    ├── public/
    ├── src/
    │   ├── services/
    │   │   └── api.js           # Axios clients for user and authentication APIs
    │   ├── App.jsx              # Register, login, and protected user dashboard
    │   ├── index.css            # Auth and dashboard styling
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

`node_modules/` and the frontend build output `dist/` are generated locally and are not listed above.

## API route map

| Method | Path | Purpose | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Validate input, hash the password, create a user | Public; new accounts are `user` |
| `POST` | `/api/auth/login` | Verify password and set an HttpOnly JWT cookie | Public |
| `GET` | `/api/auth/me` | Return the authenticated user's name, age, email, role, and ID | Signed-in user |
| `GET` | `/api/auth/admin` | Example admin-only route | Admin |
| `POST` | `/api/auth/logout` | Clear the JWT cookie | Public |
| `GET` | `/api/users` | List users | Admin |
| `GET` | `/api/users/:id` | Read a user | Admin |
| `PUT` | `/api/users/:id` | Update a user | Admin |
| `DELETE` | `/api/users/:id` | Delete a user | Admin |
| `POST` | `/api/users` | Create a student/user record, optionally with an image | Public |
| `GET` | `/home` | Return `Welcome` | Public |

Admin registration is intentionally disabled. Assign an admin role only through a trusted administrative process. The API responds with `401` when authentication is missing or invalid and `403` when the signed-in user's role is insufficient.

## Verify the flow

From `backend/`, run `npm test`. Start the API with `npm start` after setting `MONGO_URI` and `JWT_SECRET` in the local `.env`. Register and log in using the routes above, then send the returned cookie to `/api/auth/me` or `/api/auth/admin`.
