import { useEffect, useState } from 'react';
import { createTask, deleteTask, getTasks, updateTask } from './api';
import { FilterBar } from './components/FilterBar';
import { SortBar } from './components/SortBar';
import { TaskCard } from './components/TaskCard';
import { TaskEditCard } from './components/TaskEditCard';
import {
  FilterType,
  NO_TASKS_TEXT,
  SortType,
  Task,
  TaskData,
} from './types';
import { filterTasks, sortTasks } from './utils';

const TASKS_PER_STEP = 8;

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentSort, setCurrentSort] = useState<SortType>('default');
  const [renderedCount, setRenderedCount] = useState(TASKS_PER_STEP);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    getTasks()
      .then((data) => setTasks(data))
      .catch(() => setTasks([]))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddNewClick = () => {
    setCurrentFilter('all');
    setCurrentSort('default');
    setRenderedCount(TASKS_PER_STEP);
    setEditingTaskId(null);
    setIsCreating(true);
  };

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

  const handleSortChange = (sort: SortType) => {
    if (sort === currentSort) {
      return;
    }
    setCurrentSort(sort);
    setRenderedCount(TASKS_PER_STEP);
    setEditingTaskId(null);
    setIsCreating(false);
  };

  const handleCreate = async (data: TaskData) => {
    setIsBusy(true);
    try {
      const created = await createTask(data);
      setTasks([created, ...tasks]);
      setIsCreating(false);
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdate = async (id: string, data: TaskData) => {
    setIsBusy(true);
    try {
      const updated = await updateTask(id, data);
      setTasks(tasks.map((task) => (task.id === id ? updated : task)));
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
      setTasks(tasks.filter((task) => task.id !== id));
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

  const filteredTasks = filterTasks(tasks, currentFilter);
  const sortedTasks = sortTasks(filteredTasks, currentSort);
  const visibleTasks = sortedTasks.slice(0, renderedCount);

  const renderBoard = () => {
    if (isLoading) {
      return <p className="board__no-tasks">Loading...</p>;
    }

    if (sortedTasks.length === 0 && !isCreating) {
      return <p className="board__no-tasks">{NO_TASKS_TEXT[currentFilter]}</p>;
    }

    return (
      <>
        {sortedTasks.length > 0 && (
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

        {sortedTasks.length > renderedCount && (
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
        tasks={tasks}
        currentFilter={currentFilter}
        onChange={handleFilterChange}
      />

      <section className="board container">{renderBoard()}</section>

      {isBusy && <div className="ui-blocker ui-blocker--on" />}
    </main>
  );
}
