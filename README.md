# Team Task Manager

A full-stack web application for managing team projects and tasks with role-based access control.

## Features

- **Authentication**: Secure signup/login with JWT
- **Project Management**: Create and manage projects with team members
- **Task Management**: Create, assign, and track task progress
- **Dashboard**: View project statistics and task overview
- **Role-based Access**: Admin and Member roles with different permissions
- **Team Collaboration**: Add team members to projects
- **Status Tracking**: Track task status (Todo, In Progress, Done)

## Tech Stack

- **Frontend**: React + Vite + Axios
- **Backend**: Node.js + Express + MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Deployment**: Railway

## Project Structure

```
team-task-manager/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   └── tasks.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ProjectsPage.jsx
    │   │   └── ProjectDetailPage.jsx
    │   ├── App.jsx
    │   ├── App.css
    │   ├── api.js
    │   └── main.jsx
    ├── package.json
    ├── vite.config.js
    └── index.html
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

#### Backend Setup

```bash
cd backend
npm install

# Create .env file with:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/team-task-manager
# JWT_SECRET=your_secret_key

npm run dev  # Start with nodemon
# OR
npm start    # Start with node
```

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - Get all user's projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add project member
- `DELETE /api/projects/:id/members/:userId` - Remove project member

### Tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/project/:projectId` - Get project tasks
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/dashboard/stats` - Get dashboard statistics

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/team-task-manager
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api
```

## Features in Detail

### Authentication
- User registration with email validation
- Secure password hashing with bcryptjs
- JWT token-based authentication
- Protected routes

### Project Management
- Create projects with descriptions
- Add/remove team members
- Set member roles (Admin/Member)
- Archive/activate projects

### Task Management
- Create tasks within projects
- Assign tasks to team members
- Set priority levels (Low, Medium, High)
- Set due dates
- Track task status

### Dashboard
- View task statistics
- See all assigned tasks
- Track overdue tasks
- Quick project access

## Deployment

### Deploy to Railway

1. Create a Railway account at https://railway.app

2. Connect your GitHub repository

3. Set environment variables:
   - Create MongoDB database on Atlas
   - Set `MONGODB_URI` with connection string
   - Set `JWT_SECRET`
   - Set `NODE_ENV=production`

4. Deploy backend and frontend as separate services

5. Get live URL and update frontend API endpoint

## Usage

1. **Register/Login**: Create an account or login with existing credentials

2. **Create Project**: From dashboard, click "New Project" and fill details

3. **Add Members**: Open project and add team members with appropriate roles

4. **Create Tasks**: Add tasks to project with assignments and due dates

5. **Track Progress**: Update task status as work progresses

6. **View Dashboard**: Monitor all tasks and project statistics

## Security Features

- Password hashing with bcryptjs
- JWT authentication
- Protected API routes
- Input validation
- CORS configuration
- SQL injection prevention with MongoDB

## Future Enhancements

- Real-time notifications
- File attachments
- Comments on tasks
- Task comments/discussions
- Export reports
- Calendar view
- Mobile app
- Integration with external tools

## License

MIT

## Support

For issues and questions, please create an issue on GitHub.

---

**Demo Video**: [2-5 minute walkthrough of features]

**Live URL**: [Deploy to Railway for live link]

**GitHub Repository**: [Link to your repo]
