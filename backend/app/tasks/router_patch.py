from uuid import UUID

from fastapi import HTTPException, status

from .mock import tasks
from .schemas import Task, TaskUpdate


async def patch_task(task_id: UUID, task_data: TaskUpdate):
    for index, task in enumerate(tasks):
        if UUID(str(task["id"])) == task_id:
            updated_data = task.copy()
            changes = task_data.model_dump(exclude_unset=True, mode="json")
            updated_data.update(changes)

            updated_task = Task.model_validate(updated_data)
            tasks[index] = updated_task.model_dump(mode="json")
            return updated_task

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
