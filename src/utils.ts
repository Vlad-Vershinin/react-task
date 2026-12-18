import dayjs from 'dayjs';
import { RepeatingDays } from './types';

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

export function isTaskRepeating(repeating: RepeatingDays): boolean {
  return Object.values(repeating).some(Boolean);
}
