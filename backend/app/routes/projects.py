
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.project import Project
from app.models.user import User
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse
)
from app.dependencies.auth import get_current_user
from app.dependencies.permissions import manager_required

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


# CREATE PROJECT
@router.post(
    "/",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED
)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):
    manager = db.query(User).filter(
        User.id == project_data.manager_id,
        User.is_active == True
    ).first()

    if not manager or manager.role not in ["admin", "project_manager"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid project manager"
        )

    if current_user.role != "admin" and project_data.manager_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only assign projects to yourself"
        )

    new_project = Project(**project_data.model_dump())

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return new_project


# GET ALL PROJECTS
@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Project).all()


# GET PROJECT BY ID
@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


# UPDATE PROJECT
@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user.role != "admin" and project.manager_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot update this project"
        )

    update_data = project_data.model_dump(exclude_unset=True)

    if "manager_id" in update_data:
        manager = db.query(User).filter(
            User.id == update_data["manager_id"],
            User.is_active == True
        ).first()

        if not manager or manager.role not in ["admin", "project_manager"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid project manager"
            )

        if current_user.role != "admin" and update_data["manager_id"] != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot reassign this project"
            )

    for key, value in update_data.items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)

    return project


# DELETE PROJECT
@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user.role != "admin" and project.manager_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot delete this project"
        )

    db.delete(project)
    db.commit()

    return {"message": "Project deleted successfully"}
