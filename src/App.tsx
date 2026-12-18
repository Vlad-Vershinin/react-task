/**
 * Главный компонент приложения (корневой экран менеджера задач).
 * Хранит уже отфильтрованный и отсортированный сервером список задач,
 * счётчики фильтров, пагинацию и управляет запросами к API.
 */

import { useEffect, useState } from 'react';
import { createTask, deleteTask, getFilterCounts, getTasks, updateTask } from './api';
import { FilterBar } from './components/FilterBar';
import { SortBar } from './components/SortBar';
import { TaskCard } from './components/TaskCard';
import { TaskEditCard } from './components/TaskEditCard';
import {
  EMPTY_COUNTS,
  FilterCounts,
  FilterType,
  NO_TASKS_TEXT,
  SortType,
  Task,
  TaskData,
} from './types';

// Сколько задач догружаем за один раз (и показываем при открытии страницы)
const TASKS_PER_STEP = 8;

export function App() {
  // Список задач, уже отфильтрованный и отсортированный на бэкенде
  const [tasks, setTasks] = useState<Task[]>([]);
  // Количество задач по каждому фильтру (для панели FilterBar)
  const [filterCounts, setFilterCounts] = useState<FilterCounts>(EMPTY_COUNTS);
  // true, пока идёт загрузка списка задач с сервера
  const [isLoading, setIsLoading] = useState(true);
  // true во время отправки POST / PATCH / DELETE — показывает оверлей, чтобы нельзя было кликать дважды
  const [isBusy, setIsBusy] = useState(false);

  // Текущий фильтр, сортировка и количество показанных карточек (для кнопки "load more")
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentSort, setCurrentSort] = useState<SortType>('default');
  const [renderedCount, setRenderedCount] = useState(TASKS_PER_STEP);

  // id задачи, которая сейчас открыта в режиме редактирования (null — ни одна не редактируется)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  // true, если открыта форма создания новой задачи сверху списка
  const [isCreating, setIsCreating] = useState(false);

  // Один раз при открытии страницы загружаем начальные счётчики для всех фильтров
  useEffect(() => {
    getFilterCounts()
      .then((counts) => setFilterCounts(counts))
      .catch(() => setFilterCounts(EMPTY_COUNTS));
  }, []);

  // Каждый раз при смене currentFilter или currentSort запрашиваем новый список у бэкенда
  useEffect(() => {
    // Флаг cancelled защищает от гонки запросов: если пользователь быстро переключил фильтр,
    // ответ от старого запроса будет проигнорирован и не перезапишет свежие данные
    let cancelled = false;
    setIsLoading(true);

    getTasks(currentFilter, currentSort)
      .then((data) => {
        if (!cancelled) {
          setTasks(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTasks([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentFilter, currentSort]);

  /**
   * Заново загружает с бэкенда текущий список задач и счётчики фильтров.
   * Вызывается после создания, изменения или удаления задачи, чтобы порядок и цифры
   * оставались на 100% синхронизированы с сервером.
   */
  const reloadData = async () => {
    const [nextTasks, nextCounts] = await Promise.all([
      getTasks(currentFilter, currentSort),
      getFilterCounts(),
    ]);
    setTasks(nextTasks);
    setFilterCounts(nextCounts);
  };

  /** Клик по "+ ADD NEW TASK": сбрасываем фильтр на "all", сортировку и открываем форму создания */
  const handleAddNewClick = () => {
    setCurrentFilter('all');
    setCurrentSort('default');
    setRenderedCount(TASKS_PER_STEP);
    setEditingTaskId(null);
    setIsCreating(true);
  };

  /** Переключение фильтра: сбрасываем сортировку, пагинацию и закрываем все открытые формы */
  const handleFilterChange = (filter: FilterType) => {
    if (filter === currentFilter) {
      return;
    }
    setCurrentFilter(filter);
    setCurrentSort('default');
    setRenderedCount(TASKS_PER_STEP);
    setEditingTaskId(null);
    setIsCreating(false);
  };

  /** Переключение сортировки: сбрасываем пагинацию к первым 8 задачам и закрываем открытые формы */
  const handleSortChange = (sort: SortType) => {
    if (sort === currentSort) {
      return;
    }
    setCurrentSort(sort);
    setRenderedCount(TASKS_PER_STEP);
    setEditingTaskId(null);
    setIsCreating(false);
  };

  /** Создание новой задачи: отправляем на сервер и перезагружаем данные с бэкенда */
  const handleCreate = async (data: TaskData) => {
    setIsBusy(true);
    try {
      await createTask(data);
      await reloadData();
      setIsCreating(false);
    } finally {
      // блок finally выполнится в любом случае — даже если сервер вернул ошибку
      setIsBusy(false);
    }
  };

  /** Обновление задачи: отправляем изменения на сервер, перезагружаем список и закрываем форму */
  const handleUpdate = async (id: string, data: TaskData) => {
    setIsBusy(true);
    try {
      await updateTask(id, data);
      await reloadData();
      if (editingTaskId === id) {
        setEditingTaskId(null);
      }
    } finally {
      setIsBusy(false);
    }
  };

  /** Удаление задачи: удаляем на сервере и обновляем список со счётчиками */
  const handleDelete = async (id: string) => {
    setIsBusy(true);
    try {
      await deleteTask(id);
      await reloadData();
      setEditingTaskId(null);
    } finally {
      setIsBusy(false);
    }
  };

  /** Быстрое переключение флага "в архиве" прямо с карточки */
  const handleToggleArchive = async (task: Task) => {
    await handleUpdate(task.id, {
      color: task.color,
      description: task.description,
      dueDate: task.dueDate,
      repeating: task.repeating,
      isArchive: !task.isArchive,
      isFavorite: task.isFavorite,
    });
  };

  /** Быстрое переключение флага "избранное" прямо с карточки */
  const handleToggleFavorite = async (task: Task) => {
    await handleUpdate(task.id, {
      color: task.color,
      description: task.description,
      dueDate: task.dueDate,
      repeating: task.repeating,
      isArchive: task.isArchive,
      isFavorite: !task.isFavorite,
    });
  };

  // Задачи уже пришли с сервера отфильтрованными и отсортированными —
  // остаётся только отрезать первые renderedCount карточек для пагинации
  const visibleTasks = tasks.slice(0, renderedCount);

  /** Выбирает, что показать в основной области доски: загрузку, заглушку или список задач */
  const renderBoard = () => {
    if (isLoading) {
      return <p className="board__no-tasks">Loading...</p>;
    }

    // Если задач нет, но пользователь нажал "+ ADD NEW TASK", заглушку НЕ показываем — рисуем доску с формой
    if (tasks.length === 0 && !isCreating) {
      return <p className="board__no-tasks">{NO_TASKS_TEXT[currentFilter]}</p>;
    }

    return (
      <>
        {tasks.length > 0 && (
          <SortBar currentSort={currentSort} onChange={handleSortChange} />
        )}

        <div className="board__tasks">
          {isCreating && (
            <TaskEditCard
              key="new"
              onSave={handleCreate}
              onCancel={() => setIsCreating(false)}
            />
          )}

          {visibleTasks.map((task) => {
            // Если именно эта задача сейчас редактируется — показываем вместо неё форму TaskEditCard
            if (editingTaskId === task.id) {
              return (
                <TaskEditCard
                  key={task.id}
                  task={task}
                  onSave={(data) => handleUpdate(task.id, data)}
                  onDelete={() => handleDelete(task.id)}
                  onCancel={() => setEditingTaskId(null)}
                />
              );
            }

            return (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => {
                  setIsCreating(false); // одновременно может быть открыта только одна форма
                  setEditingTaskId(task.id);
                }}
                onToggleArchive={() => handleToggleArchive(task)}
                onToggleFavorite={() => handleToggleFavorite(task)}
              />
            );
          })}
        </div>

        {/* Кнопка "load more" видна, пока показаны не все полученные с сервера задачи */}
        {tasks.length > renderedCount && (
          <button
            className="load-more"
            type="button"
            onClick={() => setRenderedCount(renderedCount + TASKS_PER_STEP)}
          >
            load more
          </button>
        )}
      </>
    );
  };

  return (
    <main className="main">
      <section className="main__control control container">
        <h1 className="control__title">TASKMANAGER</h1>
        {!isLoading && (
          <button
            className="control__button"
            type="button"
            disabled={isCreating}
            onClick={handleAddNewClick}
          >
            + ADD NEW TASK
          </button>
        )}
      </section>

      <FilterBar
        counts={filterCounts}
        currentFilter={currentFilter}
        onChange={handleFilterChange}
      />

      <section className="board container">{renderBoard()}</section>

      {/* Полупрозрачный экран со спиннером поверх страницы во время запроса к серверу */}
      {isBusy && <div className="ui-blocker ui-blocker--on" />}
    </main>
  );
}
