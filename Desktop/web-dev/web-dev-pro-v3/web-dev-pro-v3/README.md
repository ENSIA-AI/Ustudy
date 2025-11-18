# Course Hub - Full Stack Application

A complete course management system with JWT authentication, role-based access control (Student/Instructor), and analytics dashboard.

## Features

- **Authentication**: JWT-based login and registration
- **Role-Based Access**: Separate dashboards for Students and Instructors
- **Course Management**: 
  - Students can enroll/unenroll in courses
  - Instructors can create, edit, and delete their courses
- **Analytics Dashboard**: Instructors can view course performance metrics
- **Permissions**: Strict permission system ensuring users only see/modify their own data

## Tech Stack

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React (JSX only)
- React Router
- Simple CSS (no UI libraries)
- Context API for state management

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

### 1. Clone and Setup Backend

```bash
cd backend
npm install
```

### 2. Setup Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coursehub
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` in `.env`.

### 4. Start Backend Server

```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### 5. Setup Frontend

In the root directory (where `package.json` is):

```bash
npm install react-router-dom
```

If react-router-dom is not in your package.json, add it:

```bash
npm install react-router-dom
```

### 6. Setup Frontend Environment

Create a `.env` file in the root directory (optional, defaults to localhost:5000):

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start Frontend

```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or your Vite default port)

## Demo Credentials

The system automatically creates demo users on first run:

**Student:**
- Email: `student@demo.com`
- Password: `student123`

**Instructor:**
- Email: `instructor@demo.com`
- Password: `instructor123`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Courses
- `GET /api/courses/available` - Get all available courses (for enrollment)
- `GET /api/courses/my-courses` - Get user's courses (enrolled or created)
- `GET /api/courses/:id` - Get single course
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/:id` - Update course (instructor, own courses only)
- `DELETE /api/courses/:id` - Delete course (instructor, own courses only)
- `POST /api/courses/:id/enroll` - Enroll in course (student only)
- `POST /api/courses/:id/unenroll` - Unenroll from course (student only)

### Analytics
- `GET /api/users/analytics` - Get instructor analytics (instructor only)

## Project Structure

```
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Course.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── courses.js
│   │   └── users.js
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   └── initDemoData.js
│   ├── server.js
│   └── package.json
├── src/
│   ├── components/
│   ├── contexts/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── StudentDashboard.jsx
│   │   └── InstructorDashboard.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   ├── auth.css
│   │   └── dashboard.css
│   ├── App.jsx
│   └── main.jsx
└── README.md
```

## Features by Role

### Student Dashboard
- View enrolled courses
- Browse and enroll in available courses
- Unenroll from courses
- View course details

### Instructor Dashboard
- View created courses
- Create new courses
- Edit own courses
- Delete own courses
- View analytics:
  - Total courses
  - Total students enrolled
  - Total views
  - Engagement rate
  - Per-course performance metrics

## Permissions

- **Students**:
  - Can only view and enroll/unenroll in courses
  - Cannot create, edit, or delete courses
  - See only their enrolled courses

- **Instructors**:
  - Can create, edit, and delete only their own courses
  - Cannot modify courses created by other instructors
  - See only their created courses
  - Have access to analytics for their courses

## Development Notes

- All authentication uses JWT tokens stored in localStorage
- Passwords are hashed using bcryptjs
- MongoDB schemas include proper relationships and validation
- Frontend uses Context API for global auth state
- All API calls include proper error handling
- Loading states and error messages are displayed to users
- Responsive design works on mobile and desktop

## Troubleshooting

1. **MongoDB Connection Error**: Ensure MongoDB is running and the connection string in `.env` is correct
2. **CORS Errors**: Backend includes CORS middleware, but ensure frontend URL matches
3. **JWT Errors**: Check that `JWT_SECRET` is set in backend `.env`
4. **Port Conflicts**: Change ports in `.env` files if 5000 or 5173 are in use

## License

MIT
