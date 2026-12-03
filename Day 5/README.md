# Student CRUD API (Express + MongoDB)

## Setup
```bash
npm install
```
Copy `.env.example` to `.env` and add your MongoDB URI.
```bash
npm start
```
Server: http://localhost:5001

## Endpoints
- GET `/api/students` - Find all students
- GET `/api/students/:id` - Find by ID
- GET `/api/students/email/:email` - Find one by email
- POST `/api/students` - Create a student

POST JSON example:
```json
{ "name": "Arun", "age": 20, "email": "arun@example.com", "role": "student" }
```
Role must be `student` or `faculty`.
