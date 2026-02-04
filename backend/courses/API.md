# Course Backend API

Base URL: `http://localhost:4000`

## Course Endpoints

### GET /courses
- List all courses
- Response: `[ { id, title, description, category, difficulty, duration, lessons, price, status, thumbnail, ... } ]`

### GET /courses/:id
- Get a single course by id
- Response: `{ id, title, ... }`
- 404 if not found

### POST /courses
- Create a new course
- Body: `{ title, description, category, difficulty, duration, lessons, price, status, thumbnail }`
- Response: created course object

### PUT /courses/:id
- Update a course
- Body: `{ title, description, category, difficulty, duration, lessons, price, status, thumbnail }`
- Response: updated course object
- 404 if not found

### DELETE /courses/:id
- Delete a course
- Response: `{ success: true }`
- 404 if not found

## Enrollment Endpoints

### GET /enrollments/:useremail
- Get all courses a user is enrolled in
- Response: `[ { id, title, ... } ]`

### POST /enrollments
- Enroll a user in a course
- Body: `{ user_email, course_id }`
- Response: enrollment object or `{ message: 'Already enrolled' }`

### DELETE /enrollments
- Unenroll a user from a course
- Body: `{ user_email, course_id }`
- Response: `{ success: true }`
