export type Color = 'black' | 'yellow' | 'blue' | 'green' | 'pink';

export const COLORS: Color[] = ['black', 'yellow', 'blue', 'green', 'pink'];

export type DayKey = 'mo' | 'tu' | 'we' | 'th' | 'fr' | 'sa' | 'su';

export const DAYS: DayKey[] = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];

export interface RepeatingDays {
  mo: boolean;
  tu: boolean;
  we: boolean;
  th: boolean;
  fr: boolean;
  sa: boolean;
  su: boolean;
}

export interface TaskData {
  color: Color;
  description: string;
  dueDate: Date | null;
  repeating: RepeatingDays;
  isArchive: boolean;
  isFavorite: boolean;
}

export interface Task extends TaskData {
  id: string;
}

export type FilterType =
  | 'all'
  | 'overdue'
  | 'today'
  | 'favorites'
  | 'repeating'
  | 'archive';

export const FILTERS: FilterType[] = [
  'all',
  'overdue',
  'today',
  'favorites',
  'repeating',
  'archive',
];

export interface FilterCounts {
  all: number;
  overdue: number;
  today: number;
  favorites: number;
  repeating: number;
  archive: number;
}

export const EMPTY_COUNTS: FilterCounts = {
  all: 0,
  overdue: 0,
  today: 0,
  favorites: 0,
  repeating: 0,
  archive: 0,
};

export type SortType = 'default' | 'date-up' | 'date-down';

export const EMPTY_REPEATING: RepeatingDays = {
  mo: false,
  tu: false,
  we: false,
  th: false,
  fr: false,
  sa: false,
  su: false,
};

export const NO_TASKS_TEXT = {
  all: 'Click «ADD NEW TASK» in menu to create your first task',
  overdue: 'There are no overdue tasks now',
  today: 'There are no tasks today',
  favorites: 'There are no favorite tasks now',
  repeating: 'There are no repeating tasks now',
  archive: 'There are no archive tasks now',
};
