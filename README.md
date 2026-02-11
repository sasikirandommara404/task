# Team Task Management System

A full-stack role-based Task Management System built with Node.js, Express, React, and PostgreSQL.

## Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Manager, User)
- Secure password hashing with bcrypt
- Session expiration (7 days)

### Core Functionalities
- **User Management**: Registration, login, profile management
- **Task Management**: Create, assign, update status (To Do, In Progress, Done)
- **Team Management**: Create teams, assign managers and members
- **Comments**: Collaboration through task comments
- **Notifications**: Mock email notifications for task events

### Dashboard
- Task status overview
- Completion rate tracking
- Upcoming deadlines
- Overdue tasks alert
- Admin statistics

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs

### Frontend
- **Library**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Notifications**: React Toastify

## Project Structure

```
task-management-system/
├── backend/
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper utilities
│   │   └── server.js       # Entry point
│   ├── .env
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── App.js          # Main component
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Database Setup

1. Install PostgreSQL and create a database:
```sql
CREATE DATABASE task_management;
```

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the database credentials:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_management
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

4. Seed the database with sample data:
```bash
npm run db:seed
```

5. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Sample Credentials

After running the seed script, use these credentials:

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Admin   | admin@example.com       | admin123    |
| Manager | manager@example.com     | manager123  |
| User    | user1@example.com       | user123     |
| User    | user2@example.com       | user123     |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Users (Admin/Manager)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id/role` - Update user role (Admin)
- `PUT /api/users/:id/team` - Assign user to team
- `DELETE /api/users/:id` - Delete user (Admin)

### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get team by ID
- `POST /api/teams` - Create team (Admin)
- `PUT /api/teams/:id` - Update team
- `POST /api/teams/:id/members` - Add team member
- `DELETE /api/teams/:id/members/:userId` - Remove member
- `DELETE /api/teams/:id` - Delete team (Admin)

### Tasks
- `GET /api/tasks` - Get tasks (filtered by role)
- `GET /api/tasks/:id` - Get task details
- `POST /api/tasks` - Create task (Admin/Manager)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Comments
- `GET /api/comments/task/:taskId` - Get task comments
- `POST /api/comments/task/:taskId` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/user/:userId` - Get user task summary

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

## Role Permissions

### Admin
- Full access to all features
- Manage all users and roles
- Create and manage teams
- Create, assign, and manage all tasks

### Manager
- Create and manage tasks for their team
- Add/remove team members
- View team dashboard
- Assign tasks to team members

### User
- View assigned tasks
- Update task status
- Add comments to assigned tasks
- View personal dashboard

## Notifications

The system includes mock email notifications that are logged to the console when:
- A task is assigned to a user
- Task status is updated
- A comment is added to a task

## License

This project is created for educational purposes.
