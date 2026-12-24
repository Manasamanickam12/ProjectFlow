
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: Optional[str] = None
    status: str = "active"
    priority: str = "medium"
    manager_id: int
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    manager_id: Optional[int] = None
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    status: str
    priority: str
    manager_id: int
    start_date: Optional[datetime]
    due_date: Optional[datetime]
    created_at: Optional[datetime]

    model_config = {"from_attributes": True}
