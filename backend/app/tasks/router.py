from fastapi import APIRouter, status
from fastapi.routing import APIRoute

from .router_delete import delete_task
from .router_get import get_tasks
from .router_patch import patch_task
from .router_post import post_task
from .schemas import Task

prefix = "/tasks"

tasks_router = APIRouter(
    tags=["Tasks"],
    routes=[
        APIRoute(
            path=f"{prefix}",
            endpoint=get_tasks,
            methods=["GET"],
            response_model=list[Task],
        ),
        APIRoute(
            path=f"{prefix}",
            endpoint=post_task,
            methods=["POST"],
            response_model=Task,
            status_code=status.HTTP_201_CREATED,
        ),
        APIRoute(
            path=f"{prefix}/{{task_id}}",
            endpoint=patch_task,
            methods=["PATCH"],
            response_model=Task,
        ),
        APIRoute(
            path=f"{prefix}/{{task_id}}",
            endpoint=delete_task,
            methods=["DELETE"],
            status_code=status.HTTP_204_NO_CONTENT,
        ),
    ],
)
