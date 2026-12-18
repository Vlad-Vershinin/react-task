/**
 * Вспомогательные функции (утилиты) для отображения карточки и формы:
 * форматирование даты и проверка дедлайна/повторов.
 * Фильтрация и сортировка теперь выполняются на бэкенде, поэтому их здесь нет.
 */

import dayjs from 'dayjs';
import { RepeatingDays } from './types';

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

/** Проверяет, включён ли повтор хотя бы для одного дня недели */
export function isTaskRepeating(repeating: RepeatingDays): boolean {
  return Object.values(repeating).some(Boolean);
}
