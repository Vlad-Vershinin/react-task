/**
 * Модуль для общения с FastAPI-сервером по HTTP (REST API).
 * Здесь живут все fetch-запросы (получить, создать, обновить, удалить задачу)
 * и функции перевода формата данных между сервером и React-клиентом.
 */

import { Color, RepeatingDays, Task, TaskData } from './types';

// Базовый адрес эндпоинта задач на локальном FastAPI-бэкенде
const API_URL = 'http://localhost:8000/api/v1/tasks';

// Формат задачи, в котором её присылает бэкенд (в Python принято snake_case, дата — строка ISO)
interface ServerTask {
  id: string;
  color: Color;
  description: string;
  due_date: string | null;
  is_archived: boolean;
  is_favorite: boolean;
  repeating_days: RepeatingDays;
}

/**
 * Переводит задачу из серверного формата (snake_case) в удобный для фронта формат (camelCase),
 * а строковую дату превращает в настоящий объект Date.
 */
function fromServer(item: ServerTask): Task {
  return {
    id: item.id,
    color: item.color,
    description: item.description,
    dueDate: item.due_date ? new Date(item.due_date) : null,
    isArchive: item.is_archived,
    isFavorite: item.is_favorite,
    repeating: item.repeating_days,
  };
}

/**
 * Обратное преобразование: перед отправкой на сервер переводим объект задачи в snake_case
 * и превращаем Date в ISO-строку (например, "2026-12-16T16:00:00.000Z").
 */
function toServer(task: TaskData) {
  return {
    color: task.color,
    description: task.description,
    due_date: task.dueDate ? task.dueDate.toISOString() : null,
    is_archived: task.isArchive,
    is_favorite: task.isFavorite,
    repeating_days: task.repeating,
  };
}

/** Загружает с сервера список всех задач (GET /tasks) */
export async function getTasks(): Promise<Task[]> {
  const res = await fetch(API_URL);
  // fetch не считает HTTP-ошибки (404, 500) исключением сам по себе — проверяем res.ok вручную
  if (!res.ok) {
    throw new Error('Failed to load tasks');
  }
  const data: ServerTask[] = await res.json();
  return data.map(fromServer);
}

/** Создаёт новую задачу на сервере (POST /tasks) и возвращает её уже с присвоенным id */
export async function createTask(task: TaskData): Promise<Task> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, // говорим серверу, что в body лежит JSON
    body: JSON.stringify(toServer(task)),
  });
  if (!res.ok) {
    throw new Error('Failed to create task');
  }
  const data: ServerTask = await res.json();
  return fromServer(data);
}

/** Обновляет существующую задачу по id (PATCH /tasks/:id) */
export async function updateTask(id: string, task: TaskData): Promise<Task> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toServer(task)),
  });
  if (!res.ok) {
    throw new Error('Failed to update task');
  }
  const data: ServerTask = await res.json();
  return fromServer(data);
}

/**
 * Удаляет задачу на сервере (DELETE /tasks/:id).
 * Важно: бэкенд возвращает статус 204 No Content с пустым телом,
 * поэтому res.json() вызывать нельзя — иначе будет ошибка парсинга.
 */
export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error('Failed to delete task');
  }
}
