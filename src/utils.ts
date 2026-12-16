import dayjs from 'dayjs';
import { FilterType, RepeatingDays, SortType, Task } from './types';

export function humanizeDueDate(dueDate: Date | null): string {
  if (!dueDate) {
    return '';
  }
  return dayjs(dueDate).format('D MMMM');
}

export function isTaskExpired(dueDate: Date | null): boolean {
  if (!dueDate) {
    return false;
  }
  return dayjs().isAfter(dueDate, 'D');
}

export function isTaskExpiringToday(dueDate: Date | null): boolean {
  if (!dueDate) {
    return false;
  }
  return dayjs(dueDate).isSame(dayjs(), 'D');
}

export function isTaskRepeating(repeating: RepeatingDays): boolean {
  return Object.values(repeating).some(Boolean);
}

export function filterTasks(tasks: Task[], filterType: FilterType): Task[] {
  if (filterType === 'all') {
    return tasks.filter((task) => !task.isArchive);
  }
  if (filterType === 'overdue') {
    return tasks.filter((task) => isTaskExpired(task.dueDate) && !task.isArchive);
  }
  if (filterType === 'today') {
    return tasks.filter((task) => isTaskExpiringToday(task.dueDate) && !task.isArchive);
  }
  if (filterType === 'favorites') {
    return tasks.filter((task) => task.isFavorite && !task.isArchive);
  }
  if (filterType === 'repeating') {
    return tasks.filter((task) => isTaskRepeating(task.repeating) && !task.isArchive);
  }
  return tasks.filter((task) => task.isArchive);
}

function getWeightForNullDate(dateA: Date | null, dateB: Date | null): number | null {
  if (dateA === null && dateB === null) {
    return 0;
  }
  if (dateA === null) {
    return 1;
  }
  if (dateB === null) {
    return -1;
  }
  return null;
}

export function sortTasks(tasks: Task[], sortType: SortType): Task[] {
  if (sortType === 'default') {
    return tasks;
  }

  return [...tasks].sort((a, b) => {
    const weight = getWeightForNullDate(a.dueDate, b.dueDate);
    if (weight !== null) {
      return weight;
    }

    if (sortType === 'date-up') {
      return dayjs(a.dueDate).diff(dayjs(b.dueDate));
    }
    return dayjs(b.dueDate).diff(dayjs(a.dueDate));
  });
}
