/**
 * Карточка задачи в обычном режиме просмотра.
 * Показывает цветную волну, текст задачи, дату дедлайна и три кнопки управления:
 * edit (открыть форму редактирования), archive и favorites.
 */

import { useState } from 'react';
import { Task } from '../types';
import { humanizeDueDate, isTaskExpired, isTaskRepeating } from '../utils';

interface TaskCardProps {
  task: Task;
  onEdit: () => void; // переключить карточку в режим редактирования
  onToggleArchive: () => Promise<void>; // перенести в архив или вернуть из него
  onToggleFavorite: () => Promise<void>; // добавить в избранное или убрать
}

export function TaskCard({
  task,
  onEdit,
  onToggleArchive,
  onToggleFavorite,
}: TaskCardProps) {
  // Если запрос к серверу упал с ошибкой, включаем CSS-анимацию тряски на 600мс
  const [isShaking, setIsShaking] = useState(false);

  const shake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);
  };

  const handleArchive = async () => {
    try {
      await onToggleArchive();
    } catch {
      shake(); // при ошибке сети/сервера карточка потрясётся
    }
  };

  const handleFavorite = async () => {
    try {
      await onToggleFavorite();
    } catch {
      shake();
    }
  };

  // Дополнительные CSS-классы для просроченных и повторяющихся задач (делают карточку красной / меняют волну)
  const deadlineClass = isTaskExpired(task.dueDate) ? 'card--deadline' : '';
  const repeatClass = isTaskRepeating(task.repeating) ? 'card--repeat' : '';
  const shakeClass = isShaking ? 'shake' : '';

  return (
    <article className={`card card--${task.color} ${deadlineClass} ${repeatClass} ${shakeClass}`}>
      <div className="card__form">
        <div className="card__inner">
          <div className="card__control">
            <button
              type="button"
              className="card__btn card__btn--edit"
              onClick={onEdit}
            >
              edit
            </button>
            {/* Важно: card__btn--disabled здесь только для стиля (перечёркнутая/серая кнопка),
                настоящий HTML-атрибут disabled ставить нельзя, иначе нельзя будет снять флаг обратно */}
            <button
              type="button"
              className={`card__btn card__btn--archive ${task.isArchive ? 'card__btn--disabled' : ''}`}
              onClick={handleArchive}
            >
              archive
            </button>
            <button
              type="button"
              className={`card__btn card__btn--favorites ${task.isFavorite ? 'card__btn--disabled' : ''}`}
              onClick={handleFavorite}
            >
              favorites
            </button>
          </div>

          <div className="card__color-bar">
            {/* Ссылка #wave берёт SVG-шаблон волны, спрятанный в index.html */}
            <svg className="card__color-bar-wave" width="100%" height="10">
              <use href="#wave" />
            </svg>
          </div>

          <div className="card__textarea-wrap">
            <p className="card__text">{task.description}</p>
          </div>

          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                <div className="card__date-deadline">
                  <p className="card__input-deadline-wrap">
                    <span className="card__date">{humanizeDueDate(task.dueDate)}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
