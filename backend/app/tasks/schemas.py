from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field
from pydantic_extra_types.color import Color


class RepeatingDays(BaseModel):
    mo: bool
    tu: bool
    we: bool
    th: bool
    fr: bool
    sa: bool
    su: bool


class TaskCreate(BaseModel):
    color: Color
    description: str = Field(min_length=1, max_length=255)
    due_date: datetime | None = None
    is_archived: bool = False
    is_favorite: bool = False
    repeating_days: RepeatingDays


class TaskUpdate(BaseModel):
    color: Color | None = None
    description: str | None = Field(default=None, min_length=1, max_length=255)
    due_date: datetime | None = None
    is_archived: bool | None = None
    is_favorite: bool | None = None
    repeating_days: RepeatingDays | None = None


class Task(TaskCreate):
    id: UUID
