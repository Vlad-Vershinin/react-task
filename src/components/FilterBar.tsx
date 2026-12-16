import { Fragment } from 'react';
import { FILTERS, FilterType, Task } from '../types';
import { filterTasks } from '../utils';

interface FilterBarProps {
  tasks: Task[];
  currentFilter: FilterType;
  onChange: (filter: FilterType) => void;
}

export function FilterBar({ tasks, currentFilter, onChange }: FilterBarProps) {
  return (
    <section className="main__filter filter container">
      {FILTERS.map((type) => {
        const count = filterTasks(tasks, type).length;
        const id = `filter__${type}`;

        return (
          <Fragment key={type}>
            <input
              type="radio"
              id={id}
              className="filter__input visually-hidden"
              name="filter"
              value={type}
              checked={type === currentFilter}
              disabled={count === 0}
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
