
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, Field


TaskStatus = Literal[
    "pending",
    "in_progress",
    "in_review",
    "completed"
]

TaskPriority = Literal[
    "low",
    "medium",
    "high",
    "critical"
]


class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: Optional[str] = None

    status: TaskStatus = "pending"
    priority: TaskPriority = "medium"

    project_id: int
    assigned_to: Optional[int] = None

    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=200
    )

    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    assigned_to: Optional[int] = None
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None


class TaskStatusUpdate(BaseModel):
    status: TaskStatus


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]

    status: str
    priority: str

    project_id: int
    assigned_to: Optional[int]
    created_by: int

    start_date: Optional[datetime]
    due_date: Optional[datetime]

    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = {"from_attributes": True}
