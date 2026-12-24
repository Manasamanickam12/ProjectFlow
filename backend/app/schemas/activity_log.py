
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ActivityLogResponse(BaseModel):
    id: int
    action: str
    description: Optional[str]
    user_id: int
    project_id: Optional[int]
    task_id: Optional[int]
    created_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
