from uuid import uuid4

from .mock import tasks
from .schemas import Task, TaskCreate


async def post_task(task_data: TaskCreate):
    task = Task(id=uuid4(), **task_data.model_dump())
    tasks.append(task.model_dump(mode="json"))
    return task
