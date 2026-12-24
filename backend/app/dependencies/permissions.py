
from fastapi import Depends, HTTPException, status

from app.dependencies.auth import get_current_user
from app.models.user import User


def require_roles(*allowed_roles):
    def role_checker(
        current_user: User = Depends(get_current_user)
    ):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action"
            )

        return current_user

    return role_checker


# Role-specific permissions
admin_required = require_roles("admin")

manager_required = require_roles("admin", "project_manager")

developer_required = require_roles(
    "admin",
    "project_manager",
    "developer"
)
