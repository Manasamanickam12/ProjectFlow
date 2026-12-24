
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.permissions import (
    admin_required,
    manager_required
)
from app.models.user import User

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(admin_required)
):
    return {
        "message": "Welcome to the Admin Dashboard",
        "user": current_user.full_name,
        "role": current_user.role
    }


@router.get("/users")
def get_team_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(manager_required)
):
    users = db.query(User).order_by(User.id).all()

    return [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at
        }
        for user in users
    ]
