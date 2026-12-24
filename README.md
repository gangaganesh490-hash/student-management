public link:=https://student-management-1-ofcj.onrender.com/
# Student Management System

## Run
Requires Node.js 22.13 or newer.

    npm install
    npm start

Open http://localhost:3000. The database file `students.db` is created automatically.

## Structure
- `public/index.html`: frontend (HTML, CSS, JavaScript)
- `server.js`: Express REST API, validation and SQLite database

## API
| Method | Route | Action |
|---|---|---|
| GET | /api/students | List students |
| POST | /api/students | Add a student |
| PUT | /api/students/:id | Update a student |
| DELETE | /api/students/:id | Delete a student |

## Concepts shown
- Frontend logic: CRUD with fetch, search, course filter, sorting, live average
- Database: SQLite schema with constraints, parameterised queries
- UI: responsive table that stacks on phones, light and dark themes, form errors, escaped output

## Possible extensions
Login and roles, pagination, attendance, CSV export.
