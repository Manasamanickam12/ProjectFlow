# ProjectFlow – Project Management Platform

A full-stack project management platform built to manage projects, assign tasks, track progress, and monitor team performance.

## 🚀 Features

### Authentication
- User registration and login
- JWT-based authentication
- Role-based access control
- User profile management

### Project Management
- Create and manage projects
- Track project status and priority
- View project details

### Task Management
- Create, update, and manage tasks
- Assign tasks to developers
- Set task priorities and deadlines
- Track task status
- Search and filter tasks

### Team Management
- View team members
- Manage user roles
- Monitor active users

### Dashboard & Analytics
- Total projects and tasks
- Completed and pending tasks
- Team member statistics
- Task completion percentage

### Activity Tracking
- Monitor project and task activities
- Maintain activity history
- Add task comments

## 🛠️ Technologies Used

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication

**Database**
- PostgreSQL

**Tools**
- Git
- GitHub
- Visual Studio Code
- Swagger UI

## 📁 Project Structure

```text
ProjectFlow/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── dependencies/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── services/
│   └── package.json
│
├── .env.example
├── .gitignore
├── README.md
├── start.sh
└── stop.sh
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Manasamanickam12/ProjectFlow.git
cd ProjectFlow
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
..\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables and PostgreSQL database using the project's `.env.example` as a reference.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:3000

## 🔐 User Roles

| Role | Access |
|---|---|
| Admin | Administrative operations |
| Project Manager | Project and team management |
| Developer | Assigned task management |

## 🔗 API Modules

- `/auth` – Authentication
- `/admin` – Administrative operations
- `/projects` – Project management
- `/tasks` – Task management
- `/activity-logs` – Activity tracking
- `/comments` – Task comments
- `/analytics` – Dashboard analytics

## 🔒 Security

- JWT-based authentication
- Password hashing
- Role-based permissions
- Protected API endpoints
- Environment variables for sensitive configuration

## 👩‍💻 Author

**Manasa M**

GitHub: [Manasamanickam12](https://github.com/Manasamanickam12)

---

⭐ If you find this project useful, consider giving the repository a star.