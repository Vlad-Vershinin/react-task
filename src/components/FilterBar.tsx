/**
 * Панель фильтров под шапкой сайта (ALL, OVERDUE, TODAY, FAVORITES, REPEATING, ARCHIVE).
 * Для каждого фильтра считает количество подходящих задач и отключает пустые вкладки.
 */

import { Fragment } from 'react';
import { FILTERS, FilterType, Task } from '../types';
import { filterTasks } from '../utils';

interface FilterBarProps {
  tasks: Task[]; // общий список всех задач (чтобы посчитать счётчики для каждого фильтра)
  currentFilter: FilterType; // какой фильтр сейчас выбран
  onChange: (filter: FilterType) => void; // колбэк, который вызывается при клике на фильтр
}

export function FilterBar({ tasks, currentFilter, onChange }: FilterBarProps) {
  return (
    <section className="main__filter filter container">
      {FILTERS.map((type) => {
        // Считаем, сколько задач попадает под этот фильтр прямо сейчас
        const count = filterTasks(tasks, type).length;
        const id = `filter__${type}`;

        return (
          // Fragment с key нужен, чтобы вернуть пару <input> + <label> без лишнего <div>-обёртки
          <Fragment key={type}>
            <input
              type="radio"
              id={id}
              className="filter__input visually-hidden"
              name="filter"
              value={type}
              checked={type === currentFilter}
              disabled={count === 0} // если задач нет (0), фильтр нельзя выбрать
              onChange={() => onChange(type)}
            />
            <label htmlFor={id} className="filter__label">
              {type} <span className={`filter__${type}-count`}>{count}</span>
            </label>
          </Fragment>
        );
      })}
    </section>
  );
}
