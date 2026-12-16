/**
 * Вспомогательные функции (утилиты) для работы с датами, фильтрацией и сортировкой задач.
 * Вынесены из компонентов, чтобы в JSX оставалась только отрисовка интерфейса.
 */

import dayjs from 'dayjs';
import { FilterType, RepeatingDays, SortType, Task } from './types';

/** Форматирует дату в вид "16 December" для отображения в карточке и в поле ввода */
export function humanizeDueDate(dueDate: Date | null): string {
  if (!dueDate) {
    return '';
  }
  return dayjs(dueDate).format('D MMMM');
}

/** Проверяет, просрочена ли задача (текущий день уже позже дня дедлайна) */
export function isTaskExpired(dueDate: Date | null): boolean {
  if (!dueDate) {
    return false;
  }
  // Второй аргумент 'D' означает сравнение с точностью до календарного дня, без учёта часов и минут
  return dayjs().isAfter(dueDate, 'D');
}

/** Проверяет, выпадает ли дедлайн задачи на сегодняшний день */
export function isTaskExpiringToday(dueDate: Date | null): boolean {
  if (!dueDate) {
    return false;
  }
  return dayjs(dueDate).isSame(dayjs(), 'D');
}

/** Проверяет, включён ли повтор хотя бы для одного дня недели */
export function isTaskRepeating(repeating: RepeatingDays): boolean {
  return Object.values(repeating).some(Boolean);
}

/**
 * Возвращает только те задачи, которые подходят под выбранный фильтр.
 * Обрати внимание: архивные задачи попадают только во вкладку 'archive', во всех остальных они скрыты.
 */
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

/**
 * Вспомогательная функция для sort(): решает порядок задач, если у одной или обеих нет даты.
 * Задачи без дедлайна всегда отправляются в конец списка (вес 1 / -1).
 */
function getWeightForNullDate(dateA: Date | null, dateB: Date | null): number | null {
  if (dateA === null && dateB === null) {
    return 0; // обе без даты — порядок не меняется
  }
  if (dateA === null) {
    return 1; // первая без даты — уходит правее (в конец)
  }
  if (dateB === null) {
    return -1; // вторая без даты — первая остаётся левее
  }
  return null; // у обеих задач есть даты, дальше сравниваем их напрямую
}

/**
 * Сортирует массив задач в зависимости от выбранного режима.
 * Используем [...tasks], чтобы создать копию массива: метод .sort() меняет массив на месте,
 * а в React исходный state мутировать нельзя.
 */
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
      return dayjs(a.dueDate).diff(dayjs(b.dueDate)); // от ранних дат к поздним
    }
    return dayjs(b.dueDate).diff(dayjs(a.dueDate)); // от поздних дат к ранним
  });
}
