
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.models.task import Task
from app.dependencies.auth import get_current_user


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


@router.get("/dashboard")
def get_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_projects = db.query(Project).count()
    total_tasks = db.query(Task).count()

    completed_tasks = db.query(Task).filter(
        func.lower(Task.status) == "completed"
    ).count()

    pending_tasks = db.query(Task).filter(
        func.lower(Task.status) == "pending"
    ).count()

    in_progress_tasks = db.query(Task).filter(
        func.lower(Task.status) == "in_progress"
    ).count()

    total_developers = db.query(User).filter(
        User.role == "developer",
        User.is_active == True
    ).count()

    completion_percentage = (
        round((completed_tasks / total_tasks) * 100, 2)
        if total_tasks > 0 else 0
    )

    return {
        "total_projects": total_projects,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "in_progress_tasks": in_progress_tasks,
        "total_developers": total_developers,
        "completion_percentage": completion_percentage
    }
