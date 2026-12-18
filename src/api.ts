import { Color, FilterCounts, FilterType, RepeatingDays, SortType, Task, TaskData } from './types';

const API_URL = 'http://localhost:8000/api/v1/tasks';

interface ServerTask {
  id: string;
  color: Color;
  description: string;
  due_date: string | null;
  is_archived: boolean;
  is_favorite: boolean;
  repeating_days: RepeatingDays;
}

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

export async function getTasks(
  filter: FilterType = 'all',
  sort: SortType = 'default',
  limit?: number,
  offset?: number
): Promise<Task[]> {
  const params = new URLSearchParams();

  if (filter !== 'all') {
    params.set('filter', filter);
  }
  if (sort === 'date-up') {
    params.set('sort', 'asc');
  } else if (sort === 'date-down') {
    params.set('sort', 'desc');
  }
  if (limit !== undefined) {
    params.set('limit', String(limit));
  }
  if (offset !== undefined) {
    params.set('offset', String(offset));
  }

  const query = params.toString();
  const url = query ? `${API_URL}?${query}` : API_URL;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to load tasks');
  }
  const data: ServerTask[] = await res.json();
  return data.map(fromServer);
}

export async function getFilterCounts(): Promise<FilterCounts> {
  const [all, overdue, today, favorites, repeating, archive] = await Promise.all([
    getTasks('all'),
    getTasks('overdue'),
    getTasks('today'),
    getTasks('favorites'),
    getTasks('repeating'),
    getTasks('archive'),
  ]);

  return {
    all: all.length,
    overdue: overdue.length,
    today: today.length,
    favorites: favorites.length,
    repeating: repeating.length,
    archive: archive.length,
  };
}

export async function createTask(task: TaskData): Promise<Task> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toServer(task)),
  });
  if (!res.ok) {
    throw new Error('Failed to create task');
  }
  const data: ServerTask = await res.json();
  return fromServer(data);
}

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

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error('Failed to delete task');
  }
}
