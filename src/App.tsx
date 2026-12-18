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

const TASKS_PER_STEP = 8;

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filterCounts, setFilterCounts] = useState<FilterCounts>(EMPTY_COUNTS);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentSort, setCurrentSort] = useState<SortType>('default');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    getFilterCounts()
      .then((counts) => setFilterCounts(counts))
      .catch(() => setFilterCounts(EMPTY_COUNTS));
  }, []);

  useEffect(() => {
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

  const reloadData = async () => {
    const limit = Math.max(TASKS_PER_STEP, tasks.length);
    const [nextTasks, nextCounts] = await Promise.all([
      getTasks(currentFilter, currentSort, limit, 0),
      getFilterCounts(),
    ]);
    setTasks(nextTasks);
    setFilterCounts(nextCounts);
  };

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

  const handleAddNewClick = () => {
    setCurrentFilter('all');
    setCurrentSort('default');
    setEditingTaskId(null);
    setIsCreating(true);
  };

  const handleFilterChange = (filter: FilterType) => {
    if (filter === currentFilter) {
      return;
    }
    setCurrentFilter(filter);
    setCurrentSort('default');
    setEditingTaskId(null);
    setIsCreating(false);
  };

  const handleSortChange = (sort: SortType) => {
    if (sort === currentSort) {
      return;
    }
    setCurrentSort(sort);
    setEditingTaskId(null);
    setIsCreating(false);
  };

  const handleCreate = async (data: TaskData) => {
    setIsBusy(true);
    try {
      await createTask(data);
      await reloadData();
      setIsCreating(false);
    } finally {
      setIsBusy(false);
    }
  };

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

  const renderBoard = () => {
    if (isLoading) {
      return <p className="board__no-tasks">Loading...</p>;
    }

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

          {tasks.map((task) => {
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
                  setIsCreating(false);
                  setEditingTaskId(task.id);
                }}
                onToggleArchive={() => handleToggleArchive(task)}
                onToggleFavorite={() => handleToggleFavorite(task)}
              />
            );
          })}
        </div>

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

      {isBusy && <div className="ui-blocker ui-blocker--on" />}
    </main>
  );
}
