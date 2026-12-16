from uuid import UUID

from fastapi import HTTPException, status

from .mock import tasks


async def delete_task(task_id: UUID):
    for index, task in enumerate(tasks):
        if UUID(str(task["id"])) == task_id:
            tasks.pop(index)
            return

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")