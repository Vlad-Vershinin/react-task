from datetime import UTC, datetime
from typing import Literal

from fastapi import Query

from .mock import tasks


async def get_tasks(
    limit: int = Query(default=100, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    filter: Literal["overdue", "today", "favorites", "repeating", "archive"]
    | None = None,
    sort: Literal["asc", "desc"] = "asc",
):
    result = list(tasks)
    now = datetime.now(UTC)

    if filter == "overdue":
        filtered_tasks = []
        for task in result:
            if (
                task["due_date"] is not None
                and not task["is_archived"]
                and datetime.fromisoformat(task["due_date"]) < now
            ):
                filtered_tasks.append(task)
        result = filtered_tasks

    if filter == "today":
        today = now.date()
        filtered_tasks = []
        for task in result:
            if (
                task["due_date"] is not None
                and datetime.fromisoformat(task["due_date"]).date() == today
            ):
                filtered_tasks.append(task)
        result = filtered_tasks
        
    if filter == "favorites":
        filtered_tasks = []
        for task in result:
            if task["is_favorite"]:
                filtered_tasks.append(task)
        result = filtered_tasks

    if filter == "repeating":
        filtered_tasks = []
        for task in result:
            if any(task["repeating_days"].values()):
                filtered_tasks.append(task)
        result = filtered_tasks
        
    if filter == "archive":
        filtered_tasks = []
        for task in result:
            if task["is_archived"]:
                filtered_tasks.append(task)
        result = filtered_tasks

    def due_date(task: dict) -> datetime:
        if task["due_date"] is None:
            return datetime.max.replace(tzinfo=UTC)
        return datetime.fromisoformat(task["due_date"])

    result.sort(key=due_date, reverse=sort == "desc")
    end = offset + limit
    return result[offset:end]
