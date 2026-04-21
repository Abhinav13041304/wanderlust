import { useState, useRef, useEffect } from 'react';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function DatePicker({ value, onChange, minDate, label }) {
  const [open, setOpen] = useState(false);
  const selected = new Date(value + 'T00:00:00');
  const [viewMonth, setViewMonth] = useState(selected.getMonth());
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [animDir, setAnimDir] = useState(null);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Sync view when value changes externally
  useEffect(() => {
    const d = new Date(value + 'T00:00:00');
    setViewMonth(d.getMonth());
    setViewYear(d.getFullYear());
  }, [value]);

  const minD = minDate ? new Date(minDate + 'T00:00:00') : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const prevMonth = () => {
    setAnimDir('prev');
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
    setTimeout(() => setAnimDir(null), 250);
  };

  const nextMonth = () => {
    setAnimDir('next');
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
    setTimeout(() => setAnimDir(null), 250);
  };

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const cells = [];
  // Previous month trailing days
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const d = new Date(viewYear, viewMonth - 1, day);
    cells.push({ day, date: d, outside: true });
  }
  // Current month
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(viewYear, viewMonth, i);
    cells.push({ day: i, date: d, outside: false });
  }
  // Next month leading days
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(viewYear, viewMonth + 1, i);
    cells.push({ day: i, date: d, outside: true });
  }

  const handleSelect = (cell) => {
    if (cell.outside) return;
    const dateStr = toDateString(cell.date);
    if (minD && cell.date < minD) return;
    onChange(dateStr);
    setOpen(false);
  };

  const isDisabled = (cell) => {
    if (minD && cell.date < minD) return true;
    return false;
  };

  return (
    <div className="custom-datepicker" ref={ref}>
      <div
        className={`datepicker-trigger ${open ? 'active' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <span className="datepicker-value">{formatDisplayDate(value)}</span>
        <span className="material-symbols-outlined datepicker-icon">calendar_month</span>
      </div>

      {open && (
        <div className="datepicker-dropdown">
          {/* Header */}
          <div className="datepicker-header">
            <button type="button" className="datepicker-nav" onClick={prevMonth}>
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <span className="datepicker-month-year">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button type="button" className="datepicker-nav" onClick={nextMonth}>
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>

          {/* Day labels */}
          <div className="datepicker-days-header">
            {DAYS.map(d => (
              <span key={d} className="datepicker-day-label">{d}</span>
            ))}
          </div>

          {/* Calendar grid */}
          <div className={`datepicker-grid ${animDir ? `datepicker-slide-${animDir}` : ''}`}>
            {cells.map((cell, i) => {
              const isSelected = isSameDay(cell.date, selected);
              const isToday = isSameDay(cell.date, today);
              const disabled = isDisabled(cell);

              let cls = 'datepicker-cell';
              if (cell.outside) cls += ' outside';
              if (isSelected) cls += ' selected';
              if (isToday && !cell.outside) cls += ' today';
              if (disabled) cls += ' disabled';

              return (
                <button
                  type="button"
                  key={i}
                  className={cls}
                  onClick={() => !disabled && !cell.outside && handleSelect(cell)}
                  disabled={disabled || cell.outside}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="datepicker-footer">
            <button
              type="button"
              className="datepicker-footer-btn"
              onClick={() => {
                const t = new Date();
                if (!minD || t >= minD) {
                  onChange(toDateString(t));
                  setViewMonth(t.getMonth());
                  setViewYear(t.getFullYear());
                }
                setOpen(false);
              }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
