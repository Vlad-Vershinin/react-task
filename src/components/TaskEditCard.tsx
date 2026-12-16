import { FormEvent, Fragment, useEffect, useRef, useState } from 'react';
import flatpickr from 'flatpickr';
import {
  COLORS,
  Color,
  DAYS,
  DayKey,
  EMPTY_REPEATING,
  RepeatingDays,
  Task,
  TaskData,
} from '../types';
import { humanizeDueDate, isTaskRepeating } from '../utils';

interface TaskEditCardProps {
  task?: Task;
  onSave: (data: TaskData) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}

export function TaskEditCard({
  task,
  onSave,
  onDelete,
  onCancel,
}: TaskEditCardProps) {
  const idPrefix = task ? task.id : 'new';

  const [description, setDescription] = useState(task ? task.description : '');
  const [color, setColor] = useState<Color>(task ? task.color : 'black');
  const [dueDate, setDueDate] = useState<Date | null>(task ? task.dueDate : null);
  const [repeating, setRepeating] = useState<RepeatingDays>(
    task ? { ...task.repeating } : { ...EMPTY_REPEATING }
  );
  const [isDueDate, setIsDueDate] = useState(task ? task.dueDate !== null : false);
  const [isRepeating, setIsRepeating] = useState(
    task ? isTaskRepeating(task.repeating) : false
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const dateInputRef = useRef<HTMLInputElement>(null);
  const isDisabled = isSaving || isDeleting;

  useEffect(() => {
    if (!isDueDate || !dateInputRef.current) {
      return;
    }

    const fp = flatpickr(dateInputRef.current, {
      dateFormat: 'j F',
      defaultDate: dueDate ? dueDate : undefined,
      onChange: (dates) => {
        setDueDate(dates[0] ? dates[0] : null);
      },
    });

    return () => {
      fp.destroy();
    };
  }, [isDueDate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDisabled) {
        e.preventDefault();
        onCancel();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDisabled, onCancel]);

  const shake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);
  };

  const handleToggleDueDate = () => {
    const next = !isDueDate;
    setIsDueDate(next);
    if (next) {
      setIsRepeating(false);
    }
  };

  const handleToggleRepeating = () => {
    const next = !isRepeating;
    setIsRepeating(next);
    if (next) {
      setIsDueDate(false);
    }
  };

  const handleToggleDay = (day: DayKey) => {
    setRepeating({ ...repeating, [day]: !repeating[day] });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        color,
        description,
        dueDate: isDueDate ? dueDate : null,
        repeating: isRepeating ? repeating : { ...EMPTY_REPEATING },
        isArchive: task ? task.isArchive : false,
        isFavorite: task ? task.isFavorite : false,
      });
    } catch {
      setIsSaving(false);
      shake();
    }
  };

  const handleDeleteClick = async () => {
    if (!onDelete) {
      onCancel();
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete();
    } catch {
      setIsDeleting(false);
      shake();
    }
  };

  const isSubmitDisabled =
    (isDueDate && dueDate === null) || (isRepeating && !isTaskRepeating(repeating));

  const repeatClass = isRepeating ? 'card--repeat' : '';
  const shakeClass = isShaking ? 'shake' : '';

  return (
    <article className={`card card--edit card--${color} ${repeatClass} ${shakeClass}`}>
      <form className="card__form" onSubmit={handleSubmit}>
        <div className="card__inner">
          <div className="card__color-bar">
            <svg className="card__color-bar-wave" width="100%" height="10">
              <use href="#wave" />
            </svg>
          </div>

          <div className="card__textarea-wrap">
            <label>
              <textarea
                className="card__text"
                placeholder="Start typing your text here..."
                name="text"
                disabled={isDisabled}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>

          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                <button
                  className="card__date-deadline-toggle"
                  type="button"
                  disabled={isDisabled}
                  onClick={handleToggleDueDate}
                >
                  date: <span className="card__date-status">{isDueDate ? 'yes' : 'no'}</span>
                </button>

                {isDueDate && (
                  <fieldset className="card__date-deadline">
                    <label className="card__input-deadline-wrap">
                      <input
                        ref={dateInputRef}
                        className="card__date"
                        type="text"
                        placeholder=""
                        name="date"
                        defaultValue={humanizeDueDate(dueDate)}
                        disabled={isDisabled}
                      />
                    </label>
                  </fieldset>
                )}

                <button
                  className="card__repeat-toggle"
                  type="button"
                  disabled={isDisabled}
                  onClick={handleToggleRepeating}
                >
                  repeat:<span className="card__repeat-status">{isRepeating ? 'yes' : 'no'}</span>
                </button>

                {isRepeating && (
                  <fieldset className="card__repeat-days">
                    <div className="card__repeat-days-inner">
                      {DAYS.map((day) => {
                        const dayId = `repeat-${day}-${idPrefix}`;
                        return (
                          <Fragment key={day}>
                            <input
                              className="visually-hidden card__repeat-day-input"
                              type="checkbox"
                              id={dayId}
                              name="repeat"
                              value={day}
                              checked={repeating[day]}
                              disabled={isDisabled}
                              onChange={() => handleToggleDay(day)}
                            />
                            <label className="card__repeat-day" htmlFor={dayId}>
                              {day}
                            </label>
                          </Fragment>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
              </div>
            </div>

            <div className="card__colors-inner">
              <h3 className="card__colors-title">Color</h3>
              <div className="card__colors-wrap">
                {COLORS.map((itemColor) => {
                  const colorId = `color-${itemColor}-${idPrefix}`;
                  return (
                    <Fragment key={itemColor}>
                      <input
                        type="radio"
                        id={colorId}
                        className={`card__color-input card__color-input--${itemColor} visually-hidden`}
                        name={`color-${idPrefix}`}
                        value={itemColor}
                        checked={color === itemColor}
                        disabled={isDisabled}
                        onChange={() => setColor(itemColor)}
                      />
                      <label
                        htmlFor={colorId}
                        className={`card__color card__color--${itemColor}`}
                      >
                        {itemColor}
                      </label>
                    </Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card__status-btns">
            <button
              className="card__save"
              type="submit"
              disabled={isSubmitDisabled || isDisabled}
            >
              {isSaving ? 'saving...' : 'save'}
            </button>
            <button
              className="card__delete"
              type="button"
              disabled={isDisabled}
              onClick={handleDeleteClick}
            >
              {isDeleting ? 'deleting...' : 'delete'}
            </button>
          </div>
        </div>
      </form>
    </article>
  );
}
