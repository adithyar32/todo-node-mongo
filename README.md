# To-Do List Backend (Node.js + MongoDB)

A minimal backend that satisfies the assessment requirements.

## Features
- User registration & login using JWT and bcrypt
- CRUD for tasks (title, description, due date, status, category)
- Filter/sort tasks by status, category, due date
- Mark tasks completed/pending (atomic single-document updates via `findOneAndUpdate`)
- Search tasks (title/description) using MongoDB text index
- Indexes on users.email; tasks.status, tasks.category, tasks.dueDate, and text on title+description

## Tech
- Node.js, Express, Mongoose
- JWT, bcrypt
- express-validator, helmet, cors, morgan, dotenv

## Getting Started
1. Ensure MongoDB is running (e.g., `mongodb://localhost:27017`).
2. Clone this repo and install deps:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill values:
   ```env
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/todo_app
   JWT_SECRET=supersecret_change_me
   JWT_EXPIRES_IN=7d
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   It will listen on `http://localhost:4000`.

## API Endpoints
### Auth
- `POST /api/auth/register` body: `{ email, password }`
- `POST /api/auth/login` body: `{ email, password }` → `{ token }`

### Tasks (Use `Authorization: Bearer <token>`)
- `POST /api/tasks`
- `GET /api/tasks?status=pending&category=Work&dueAfter=2025-01-01&dueBefore=2025-12-31&sort=dueDate:asc,createdAt:desc`
- `GET /api/tasks/:taskId`
- `PUT /api/tasks/:taskId`
- `DELETE /api/tasks/:taskId`
- `POST /api/tasks/:taskId/markCompleted`
- `POST /api/tasks/:taskId/markPending`
- `GET /api/tasks/category/:category`
- `GET /api/tasks/search?q=meeting`

### Notes
- All task operations are scoped to the authenticated user via `userId` match.
- Single-document updates (like status changes) are atomic in MongoDB.
- Text search requires the text index defined in the Task schema.

## Postman Collection
Import the JSON file in `postman_collection.json`. It includes:
- A `baseUrl` variable (default `http://localhost:4000`)
- Auto usage of `{{token}}` for protected routes
- Example requests for all endpoints

Good luck!
