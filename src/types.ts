/**
 * Общие типы данных и константы всего приложения.
 * Этот файл нужен, чтобы TypeScript проверял структуру задач, фильтров и сортировок
 * во всех компонентах и подсказывал поля при автодополнении.
 */

// Допустимые цвета полоски у карточки задачи (совпадают с CSS-классами card--black и т.д.)
export type Color = 'black' | 'yellow' | 'blue' | 'green' | 'pink';

// Список всех цветов в том порядке, в котором они рисуются в палитре редактирования
export const COLORS: Color[] = ['black', 'yellow', 'blue', 'green', 'pink'];

// Сокращения дней недели для повторяющихся задач (такие же ключи приходят с сервера)
export type DayKey = 'mo' | 'tu' | 'we' | 'th' | 'fr' | 'sa' | 'su';

// Массив дней недели для перебора чекбоксов в форме редактирования
export const DAYS: DayKey[] = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];

// Объект повторения по дням недели: true — задача повторяется в этот день, false — нет
export interface RepeatingDays {
  mo: boolean;
  tu: boolean;
  we: boolean;
  th: boolean;
  fr: boolean;
  sa: boolean;
  su: boolean;
}

// Данные задачи без id — именно такой объект мы отправляем при создании или обновлении задачи
export interface TaskData {
  color: Color;
  description: string;
  dueDate: Date | null; // null, если у задачи не задан дедлайн
  repeating: RepeatingDays;
  isArchive: boolean;
  isFavorite: boolean;
}

// Полная задача, которая уже сохранена на сервере и имеет свой уникальный id
export interface Task extends TaskData {
  id: string;
}

// Все возможные вкладки фильтрации задач
export type FilterType =
  | 'all'
  | 'overdue'
  | 'today'
  | 'favorites'
  | 'repeating'
  | 'archive';

// Порядок отображения фильтров на панели сверху
export const FILTERS: FilterType[] = [
  'all',
  'overdue',
  'today',
  'favorites',
  'repeating',
  'archive',
];

// Количество задач для каждого фильтра (считается на основе ответов бэкенда)
export interface FilterCounts {
  all: number;
  overdue: number;
  today: number;
  favorites: number;
  repeating: number;
  archive: number;
}

// Начальные нулевые счётчики до первой загрузки с сервера
export const EMPTY_COUNTS: FilterCounts = {
  all: 0,
  overdue: 0,
  today: 0,
  favorites: 0,
  repeating: 0,
  archive: 0,
};

// Варианты сортировки задач: по умолчанию, по возрастанию даты, по убыванию даты
export type SortType = 'default' | 'date-up' | 'date-down';

// Заготовка для дней повторения, когда ни один день не выбран (новая задача или повторы выключены)
export const EMPTY_REPEATING: RepeatingDays = {
  mo: false,
  tu: false,
  we: false,
  th: false,
  fr: false,
  sa: false,
  su: false,
};

// Тексты заглушек, которые показываются, если по выбранному фильтру нет ни одной задачи
export const NO_TASKS_TEXT = {
  all: 'Click «ADD NEW TASK» in menu to create your first task',
  overdue: 'There are no overdue tasks now',
  today: 'There are no tasks today',
  favorites: 'There are no favorite tasks now',
  repeating: 'There are no repeating tasks now',
  archive: 'There are no archive tasks now',
};
