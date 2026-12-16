import { SortType } from '../types';

interface SortBarProps {
  currentSort: SortType;
  onChange: (sort: SortType) => void;
}

export function SortBar({ currentSort, onChange }: SortBarProps) {
  return (
    <div className="board__sort-list">
      <a
        href="#"
        className={`board__sort-item ${currentSort === 'default' ? 'board__sort-item--active' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          onChange('default');
        }}
      >
        SORT BY DEFAULT
      </a>
      <a
        href="#"
        className={`board__sort-item ${currentSort === 'date-up' ? 'board__sort-item--active' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          onChange('date-up');
        }}
      >
        SORT BY DATE up
      </a>
      <a
        href="#"
        className={`board__sort-item ${currentSort === 'date-down' ? 'board__sort-item--active' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          onChange('date-down');
        }}
      >
        SORT BY DATE down
      </a>
    </div>
  );
}
