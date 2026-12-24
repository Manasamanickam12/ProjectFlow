
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app.models import User, Project, Task, Comment, ActivityLog

from app.routes.auth import router as auth_router
from app.routes.admin import router as admin_router
from app.routes.projects import router as projects_router
from app.routes.tasks import router as tasks_router
from app.routes.activity_logs import router as activity_logs_router
from app.routes.comments import router as comments_router
from app.routes.analytics import router as analytics_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI application
app = FastAPI(
    title="Project Management Platform",
    description="Project and Team Management API",
    version="1.0.0"
)


# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(projects_router)
app.include_router(tasks_router)
app.include_router(activity_logs_router)
app.include_router(comments_router)
app.include_router(analytics_router)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Project Management Platform API is running!"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
