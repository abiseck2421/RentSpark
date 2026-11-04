import React, { useMemo, useState } from 'react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const pad = (value) => String(value).padStart(2, '0');
const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date, amount) =>
  new Date(date.getFullYear(), date.getMonth() + amount, 1);

function buildMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  // Always render six weeks so every month has the same height. Without this
  // a five-week month is one row shorter, and navigating months resizes the
  // calendar, which shifts the sticky booking column and makes it jitter.
  while (cells.length < 42) {
    cells.push(null);
  }
  return cells;
}

export default function PropertyCalendar({
  moveInDate,
  moveOutDate,
  onDatesChange,
  disabled = false,
}) {
  const todayKey = useMemo(() => toKey(new Date()), []);
  const [startMonth, setStartMonth] = useState(() => startOfMonth(new Date()));

  const months = [startMonth, addMonths(startMonth, 1)];
  const canGoBack = startMonth > startOfMonth(new Date());

  const handleDayClick = (date) => {
    if (disabled) return;

    const key = toKey(date);
    if (key < todayKey) return;

    // No range started yet, or a full range is selected: begin a new one.
    if (!moveInDate || (moveInDate && moveOutDate)) {
      onDatesChange(key, '');
      return;
    }

    // Clicking on/before the current move-in restarts the range.
    if (key <= moveInDate) {
      onDatesChange(key, '');
      return;
    }

    onDatesChange(moveInDate, key);
  };

  const navButtonClass =
    'w-9 h-9 rounded-lg border border-gray-700 bg-gray-900 text-gray-300 flex items-center justify-center transition-colors hover:bg-gray-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-gray-900';

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setStartMonth(addMonths(startMonth, -1))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className={navButtonClass}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center gap-4 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            Move-in / out
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-900/60 border border-blue-700" />
            Selected
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStartMonth(addMonths(startMonth, 1))}
          aria-label="Next month"
          className={navButtonClass}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {months.map((month) => (
          <div key={toKey(month)}>
            <p className="text-center text-sm font-semibold text-white mb-3">
              {month.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
            </p>

            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-center text-[11px] font-medium text-gray-500"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {buildMonthGrid(month).map((date, index) => {
                if (!date) return <span key={`empty-${index}`} className="h-9" />;

                const key = toKey(date);
                const isPast = key < todayKey;
                const isMoveIn = key === moveInDate;
                const isMoveOut = key === moveOutDate;
                const isSelected = isMoveIn || isMoveOut;
                const isInRange = Boolean(
                  moveInDate && moveOutDate && key > moveInDate && key < moveOutDate
                );
                const isToday = key === todayKey;
                const isDisabled = disabled || isPast;

                let stateClass = 'text-gray-200 hover:bg-gray-700';
                if (isSelected) {
                  stateClass = 'bg-blue-600 text-white font-bold';
                } else if (isInRange) {
                  stateClass = 'bg-blue-900/50 text-blue-100';
                } else if (isDisabled) {
                  stateClass = 'text-gray-600 cursor-not-allowed';
                } else if (isToday) {
                  stateClass = 'text-white ring-1 ring-inset ring-blue-400';
                }

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDayClick(date)}
                    disabled={isDisabled}
                    aria-label={date.toDateString()}
                    aria-pressed={isSelected}
                    className={`h-9 rounded-lg text-sm transition-colors ${stateClass}`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
