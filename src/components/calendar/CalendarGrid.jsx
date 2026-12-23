import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildMonthGrid, monthLabel, WEEKDAY_LABELS } from '../../utils/date.js';

/**
 * A month-view calendar grid. `itemsByDate` maps an ISO date string to an
 * array of items for that day; each rendered as a small pill via `renderItem`.
 */
export default function CalendarGrid({
  monthISO, onPrevMonth, onNextMonth, itemsByDate, selectedISO, onSelectDate, renderItem,
}) {
  const days = buildMonthGrid(monthISO);

  // Which way the month moved, so the grid can slide in from that side (styles/motion.css).
  const previousMonth = useRef(monthISO);
  let direction = '';
  if (monthISO > previousMonth.current) direction = ' month-next';
  else if (monthISO < previousMonth.current) direction = ' month-prev';
  useEffect(() => {
    previousMonth.current = monthISO;
  }, [monthISO]);

  return (
    <div className="calendar-grid-wrap">
      <div className="calendar-toolbar">
        <button type="button" className="ghost icon-btn" aria-label="Previous month" onClick={onPrevMonth}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h3 style={{ margin: 0 }}>{monthLabel(monthISO)}</h3>
        <button type="button" className="ghost icon-btn" aria-label="Next month" onClick={onNextMonth}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="calendar-weekdays" role="row">
        {WEEKDAY_LABELS.map((d) => (
          <span key={d} role="columnheader">{d}</span>
        ))}
      </div>

      <div className={`calendar-grid${direction}`} role="grid" key={monthISO}>
        {days.map(({ iso, day, inCurrentMonth, isToday }, index) => {
          const isWeekend = index % 7 === 0 || index % 7 === 6;
          const dayItems = itemsByDate[iso] || [];
          const isSelected = selectedISO === iso;
          return (
            <button
              type="button"
              key={iso}
              role="gridcell"
              className={`calendar-day${inCurrentMonth ? '' : ' is-outside'}${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}${isWeekend ? ' is-weekend' : ''}`}
              onClick={() => onSelectDate(iso)}
              aria-current={isToday ? 'date' : undefined}
              aria-pressed={isSelected}
            >
              <span className="calendar-day-num">{day}</span>
              {dayItems.length > 0 && (
                <span className="calendar-day-items">
                  {dayItems.slice(0, 3).map((item, i) => (
                    <span key={i} className={`calendar-day-dot${item.kind === 'leave' || item.kind === 'task' ? ` is-${item.kind}` : ''}`}>{renderItem ? renderItem(item) : ''}</span>
                  ))}
                  {dayItems.length > 3 && <span className="calendar-day-more">+{dayItems.length - 3}</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
