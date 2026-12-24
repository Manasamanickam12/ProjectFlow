
from typing import Optional, Literal

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db

from app.models.task import Task
from app.models.project import Project
from app.models.user import User

from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskStatusUpdate,
    TaskResponse
)

from app.dependencies.auth import get_current_user
from app.dependencies.permissions import manager_required


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


# CHECK WHETHER USER CAN ACCESS TASK
def check_task_access(
    task,
    current_user,
    db,
    allow_developer=True
):

    if current_user.role == "admin":
        return

    project = db.query(Project).filter(
        Project.id == task.project_id
    ).first()

    if current_user.role == "project_manager":
        if not project or project.manager_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot access this task"
            )
        return

    if current_user.role == "developer" and allow_developer:
        if task.assigned_to != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You can only access your assigned tasks"
            )
        return

    raise HTTPException(
        status_code=403,
        detail="You do not have permission"
    )


# VALIDATE DEVELOPER ASSIGNMENT
def validate_developer(db, assigned_to):

    if assigned_to is None:
        return

    developer = db.query(User).filter(
        User.id == assigned_to,
        User.is_active == True
    ).first()

    if not developer or developer.role != "developer":
        raise HTTPException(
            status_code=400,
            detail="Invalid developer assignment"
        )


# CREATE TASK
@router.post(
    "/",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):

    project = db.query(Project).filter(
        Project.id == task_data.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if (
        current_user.role != "admin"
        and project.manager_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot create tasks for this project"
        )

    validate_developer(db, task_data.assigned_to)

    if (
        task_data.start_date
        and task_data.due_date
        and task_data.start_date > task_data.due_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after due date"
        )

    new_task = Task(
        **task_data.model_dump(),
        created_by=current_user.id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


# GET ALL TASKS WITH FILTERING AND SEARCH
@router.get("/", response_model=list[TaskResponse])
def get_tasks(
    task_status: Optional[
        Literal["pending", "in_progress", "in_review", "completed"]
    ] = None,

    priority: Optional[
        Literal["low", "medium", "high", "critical"]
    ] = None,

    search: Optional[str] = None,
    overdue: bool = False,
    sort_order: Literal["asc", "desc"] = "asc",

    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),

    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Task).join(
        Project,
        Task.project_id == Project.id
    )

    # ROLE-BASED VISIBILITY
    if current_user.role == "developer":

        query = query.filter(
            Task.assigned_to == current_user.id
        )

    elif current_user.role == "project_manager":

        query = query.filter(
            Project.manager_id == current_user.id
        )

    # FILTER BY STATUS
    if task_status:

        query = query.filter(
            Task.status == task_status
        )

    # FILTER BY PRIORITY
    if priority:

        query = query.filter(
            Task.priority == priority
        )

    # SEARCH BY TITLE
    if search:

        query = query.filter(
            Task.title.ilike(f"%{search}%")
        )

    # OVERDUE TASKS
    if overdue:

        query = query.filter(
            Task.due_date < func.now(),
            Task.status != "completed"
        )

    # SORT BY DUE DATE
    if sort_order == "asc":

        query = query.order_by(Task.due_date.asc())

    else:

        query = query.order_by(Task.due_date.desc())

    return query.offset(skip).limit(limit).all()


# GET OVERDUE TASKS
@router.get("/overdue", response_model=list[TaskResponse])
def get_overdue_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Task).join(
        Project,
        Task.project_id == Project.id
    ).filter(
        Task.due_date < func.now(),
        Task.status != "completed"
    )

    if current_user.role == "developer":

        query = query.filter(
            Task.assigned_to == current_user.id
        )

    elif current_user.role == "project_manager":

        query = query.filter(
            Project.manager_id == current_user.id
        )

    return query.all()


# GET TASK BY ID
@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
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

    check_task_access(task, current_user, db)

    return task


# UPDATE TASK
@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):

    task = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if not task:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    check_task_access(
        task,
        current_user,
        db,
        allow_developer=False
    )

    update_data = task_data.model_dump(
        exclude_unset=True
    )

    if "assigned_to" in update_data:

        validate_developer(
            db,
            update_data["assigned_to"]
        )

    new_start = update_data.get(
        "start_date",
        task.start_date
    )

    new_due = update_data.get(
        "due_date",
        task.due_date
    )

    if new_start and new_due and new_start > new_due:

        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after due date"
        )

    for key, value in update_data.items():

        setattr(task, key, value)

    db.commit()
    db.refresh(task)

    return task


# CHANGE TASK STATUS
@router.patch("/{task_id}/status", response_model=TaskResponse)
def change_task_status(
    task_id: int,
    status_data: TaskStatusUpdate,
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

    check_task_access(task, current_user, db)

    # DEVELOPERS CAN ONLY UPDATE THEIR OWN TASK STATUS
    if current_user.role == "developer":

        if status_data.status not in [
            "in_progress",
            "in_review"
        ]:

            raise HTTPException(
                status_code=403,
                detail="Developers can only set In Progress or In Review"
            )

    task.status = status_data.status

    db.commit()
    db.refresh(task)

    return task


# DELETE TASK
@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):

    task = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if not task:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    check_task_access(
        task,
        current_user,
        db,
        allow_developer=False
    )

    db.delete(task)
    db.commit()

    return {
        "message": "Task deleted successfully"
    }
