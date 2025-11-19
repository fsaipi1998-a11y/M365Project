
# DS1 Collaboration Tool (Wow Edition)

A project collaboration web app built for **DS1 grading criteria** — includes:
- **CRUD** for Users, Projects, Tasks
- **Frontend↔Backend** roundtrip via REST
- **Search & filters**, **charts (Chart.js)**, **dark mode**, **simulated login**
- **Responsive** UI, clean structure

## Quickstart
```bash
npm install
npm start
# open http://localhost:3000
```

## API
- `GET/POST/PUT/DELETE /api/users`
- `GET/POST/PUT/DELETE /api/projects`
- `GET/POST/PUT/DELETE /api/tasks`
  - Query params supported for `/api/tasks`: `projectId`, `assigneeId`, `status`, `q`

## Data Models
```
User:    { uid, name, email?, role }
Project: { pid, name, description, createdAt }
Task:    { tid, title, description, projectId, assigneeId?, status, priority, dueDate?, createdAt }
```

## How to Demo (10 minutes)
1. **Use case** (30s): teams plan work across projects
2. **Live demo** (3 min):
   - Add a project, member, and tasks
   - Filter by project/status, search by text
   - Switch current user (simulated login) to show "my tasks"
   - See charts update (status distribution, tasks per assignee)
3. **Code tour** (6 min):
   - `server.js` (Express setup), routes & controllers (CRUD)
   - `models/db.js` (async file storage)
   - `public/app.js` (fetch, UI logic, charts)
   - dark mode + responsive CSS
4. **Wrap-up** (30s): DS1 criteria all covered

## Project Structure
```
ds1-collab/
├─ controllers/
│  ├─ projects.js
│  ├─ tasks.js
│  └─ users.js
├─ data/
│  ├─ projects.json
│  ├─ tasks.json
│  └─ users.json
├─ models/
│  └─ db.js
├─ public/
│  ├─ app.js
│  ├─ index.html
│  └─ styles.css
├─ routes/
│  ├─ projects.js
│  ├─ tasks.js
│  └─ users.js
├─ .gitignore
├─ package.json
├─ README.md
└─ server.js
```
