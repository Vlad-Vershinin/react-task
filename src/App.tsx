/**
 * Главный компонент приложения (корневой экран менеджера задач).
 * Хранит уже отфильтрованные, отсортированные и нарезанные по страницам сервером задачи,
 * счётчики фильтров и управляет запросами к API (включая догрузку через limit/offset).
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

// Сколько задач запрашиваем с сервера за один шаг (первая загрузка и каждый клик по "load more")
const TASKS_PER_STEP = 8;

export function App() {
  // Список уже загруженных страниц с задачами (от 1-й страницы и далее)
  const [tasks, setTasks] = useState<Task[]>([]);
  // Количество задач по каждому фильтру (для панели FilterBar и проверки, осталась ли ещё страница)
  const [filterCounts, setFilterCounts] = useState<FilterCounts>(EMPTY_COUNTS);
  // true, пока грузится первая страница при открытии или смене фильтра/сортировки
  const [isLoading, setIsLoading] = useState(true);
  // true, пока догружается следующая страница по кнопке "load more"
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // true во время отправки POST / PATCH / DELETE — показывает оверлей, чтобы нельзя было кликать дважды
  const [isBusy, setIsBusy] = useState(false);

  // Текущий фильтр и сортировка
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentSort, setCurrentSort] = useState<SortType>('default');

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

  // Каждый раз при смене currentFilter или currentSort запрашиваем первую страницу (limit=8, offset=0)
  useEffect(() => {
    // Флаг cancelled защищает от гонки запросов: если пользователь быстро переключил фильтр,
    // ответ от старого запроса будет проигнорирован и не перезапишет свежие данные
    let cancelled = false;
    setIsLoading(true);

    getTasks(currentFilter, currentSort, TASKS_PER_STEP, 0)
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
   * Заново загружает с бэкенда уже открытые задачи и счётчики фильтров.
   * Вызывается после создания, изменения или удаления задачи.
   * limit = Math.max(TASKS_PER_STEP, tasks.length) нужен, чтобы:
   * 1) не передавать limit=0 (на сервере стоит проверка ge=1);
   * 2) сохранить все уже догруженные пользователем страницы, если их было больше 8.
   */
  const reloadData = async () => {
    const limit = Math.max(TASKS_PER_STEP, tasks.length);
    const [nextTasks, nextCounts] = await Promise.all([
      getTasks(currentFilter, currentSort, limit, 0),
      getFilterCounts(),
    ]);
    setTasks(nextTasks);
    setFilterCounts(nextCounts);
  };

  /**
   * Догружает следующую порцию задач с сервера:
   * просим у бэкенда ещё TASKS_PER_STEP штук начиная с offset = tasks.length
   * и доклеиваем их в конец текущего списка.
   */
  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const moreTasks = await getTasks(
        currentFilter,
        currentSort,
        TASKS_PER_STEP,
        tasks.length
      );
      setTasks([...tasks, ...moreTasks]);
    } finally {
      setIsLoadingMore(false);
    }
  };

  /** Клик по "+ ADD NEW TASK": сбрасываем фильтр на "all", сортировку и открываем форму создания */
  const handleAddNewClick = () => {
    setCurrentFilter('all');
    setCurrentSort('default');
    setEditingTaskId(null);
    setIsCreating(true);
  };

  /** Переключение фильтра: сбрасываем сортировку и закрываем все открытые формы */
  const handleFilterChange = (filter: FilterType) => {
    if (filter === currentFilter) {
      return;
    }
    setCurrentFilter(filter);
    setCurrentSort('default');
    setEditingTaskId(null);
    setIsCreating(false);
  };

  /** Переключение сортировки: закрываем открытые формы (первую страницу подгрузит useEffect) */
  const handleSortChange = (sort: SortType) => {
    if (sort === currentSort) {
      return;
    }
    setCurrentSort(sort);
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

          {/* Бэкенд уже прислал нужное количество задач (limit/offset), рендерим массив целиком */}
          {tasks.map((task) => {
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

        {/* Кнопка "load more" видна, пока загружено меньше задач, чем всего есть по текущему фильтру */}
        {tasks.length < filterCounts[currentFilter] && (
          <button
            className="load-more"
            type="button"
            disabled={isLoadingMore}
            onClick={handleLoadMore}
          >
            {isLoadingMore ? 'loading...' : 'load more'}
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
