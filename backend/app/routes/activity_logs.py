
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models.activity_log import ActivityLog
from app.models.task import Task
from app.models.project import Project
from app.models.user import User

from app.schemas.activity_log import ActivityLogResponse

from app.dependencies.auth import get_current_user


router = APIRouter(
    prefix="/activity-logs",
    tags=["Activity Logs"]
)


# CHECK WHETHER USER CAN ACCESS ACTIVITY
def check_activity_access(activity, current_user, db):

    if current_user.role == "admin":
        return

    if activity.task_id is not None:

        task = db.query(Task).filter(
            Task.id == activity.task_id
        ).first()

        if not task:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        if current_user.role == "developer":

            if task.assigned_to != current_user.id:
                raise HTTPException(
                    status_code=403,
                    detail="You cannot access this activity"
                )

            return

    if activity.project_id is not None:

        project = db.query(Project).filter(
            Project.id == activity.project_id
        ).first()

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found"
            )

        if current_user.role == "project_manager":

            if project.manager_id != current_user.id:
                raise HTTPException(
                    status_code=403,
                    detail="You cannot access this activity"
                )

            return

    if activity.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot access this activity"
        )


# GET ALL ACTIVITY LOGS
@router.get("/", response_model=list[ActivityLogResponse])
def get_activity_logs(
    task_id: Optional[int] = None,
    project_id: Optional[int] = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(ActivityLog)

    if task_id is not None:
        query = query.filter(
            ActivityLog.task_id == task_id
        )

    if project_id is not None:
        query = query.filter(
            ActivityLog.project_id == project_id
        )

    if current_user.role == "developer":

        query = query.join(
            Task,
            ActivityLog.task_id == Task.id
        ).filter(
            Task.assigned_to == current_user.id
        )

    elif current_user.role == "project_manager":

        query = query.join(
            Project,
            ActivityLog.project_id == Project.id
        ).filter(
            Project.manager_id == current_user.id
        )

    return query.order_by(
        ActivityLog.created_at.desc()
    ).offset(skip).limit(limit).all()


# GET ACTIVITY HISTORY FOR ONE TASK
@router.get("/task/{task_id}", response_model=list[ActivityLogResponse])
def get_task_activity(
    task_id: int,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    task = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    if current_user.role == "admin":
        pass

    elif current_user.role == "developer":

        if task.assigned_to != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot view this task history"
            )

    elif current_user.role == "project_manager":

        project = db.query(Project).filter(
            Project.id == task.project_id
        ).first()

        if not project or project.manager_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot view this task history"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="You do not have permission"
        )

    return db.query(ActivityLog).filter(
        ActivityLog.task_id == task_id
    ).order_by(
        ActivityLog.created_at.desc()
    ).offset(skip).limit(limit).all()


# GET SINGLE ACTIVITY LOG
@router.get("/{activity_id}", response_model=ActivityLogResponse)
def get_activity_log(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    activity = db.query(ActivityLog).filter(
        ActivityLog.id == activity_id
    ).first()

    if not activity:
        raise HTTPException(
            status_code=404,
            detail="Activity log not found"
        )

    check_activity_access(
        activity,
        current_user,
        db
    )

    return activity
