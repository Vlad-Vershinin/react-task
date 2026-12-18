/**
 * Панель фильтров под шапкой сайта (ALL, OVERDUE, TODAY, FAVORITES, REPEATING, ARCHIVE).
 * Отображает счётчики, полученные с бэкенда, и отключает вкладки с 0 задач.
 */

import { Fragment } from 'react';
import { FILTERS, FilterCounts, FilterType } from '../types';

interface FilterBarProps {
  counts: FilterCounts; // готовые счётчики по каждому фильтру с бэкенда
  currentFilter: FilterType; // какой фильтр сейчас выбран
  onChange: (filter: FilterType) => void; // колбэк, который вызывается при клике на фильтр
}

export function FilterBar({ counts, currentFilter, onChange }: FilterBarProps) {
  return (
    <section className="main__filter filter container">
      {FILTERS.map((type) => {
        // Берём количество задач для текущего фильтра из объекта counts
        const count = counts[type];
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
