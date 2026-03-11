import React, { useState, useEffect, useRef } from 'react';
import { format, addMonths, subMonths, addYears, subYears, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday, setMonth, setYear, getYear, getMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { clsx } from 'clsx';
import { calendarBus } from './EventBus';

interface MiniCalendarProps {
  currentDate: Date;
  onDateSelect: (date: Date) => void;
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({ currentDate, onDateSelect }) => {
  const [viewDate, setViewDate] = useState(currentDate);
  const [showMonthSelector, setShowMonthSelector] = useState(false);
  const [showYearSelector, setShowYearSelector] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const yearListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewDate(currentDate);
  }, [currentDate]);

  // Close selectors when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowMonthSelector(false);
        setShowYearSelector(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll to current year when opening year selector
  const currentYear = getYear(viewDate);
  useEffect(() => {
    if (showYearSelector && yearListRef.current) {
        const selectedYearEl = yearListRef.current.querySelector(`[data-year="${currentYear}"]`);
        if (selectedYearEl) {
            selectedYearEl.scrollIntoView({ block: 'center' });
        }
    }
  }, [showYearSelector, currentYear]);

  const handlePrevMonth = () => setViewDate(subMonths(viewDate, 1));
  const handleNextMonth = () => setViewDate(addMonths(viewDate, 1));
  const handlePrevYear = () => setViewDate(subYears(viewDate, 1));
  const handleNextYear = () => setViewDate(addYears(viewDate, 1));

  const handleDateClick = (date: Date) => {
    onDateSelect(date);
    calendarBus.emit('miniCalendarDateSelected', date);
  };

  const handleMonthSelect = (monthIndex: number) => {
    const newDate = setMonth(viewDate, monthIndex);
    setViewDate(newDate);
    onDateSelect(newDate);
    calendarBus.emit('dateChanged', newDate);
    setShowMonthSelector(false);
  };

  const handleYearSelect = (year: number) => {
    const newDate = setYear(viewDate, year);
    setViewDate(newDate);
    onDateSelect(newDate);
    calendarBus.emit('dateChanged', newDate);
    setShowYearSelector(false);
  };

  const toggleMonthSelector = () => {
    setShowMonthSelector(!showMonthSelector);
    setShowYearSelector(false);
  };

  const toggleYearSelector = () => {
    setShowYearSelector(!showYearSelector);
    setShowMonthSelector(false);
  };

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Generate years for selector (e.g., 1900 - 2100)
  const years = Array.from({ length: 201 }, (_, i) => 1900 + i);

  return (
    <div ref={containerRef} className="w-64 p-4 bg-white border-r border-gray-200 flex flex-col h-full relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1">
          <button onClick={handlePrevYear} className="p-1 hover:bg-gray-100 rounded text-gray-500">
            <ChevronsLeft size={16} />
          </button>
          <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded text-gray-500">
            <ChevronLeft size={16} />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
            <span 
                onClick={toggleMonthSelector} 
                className="text-sm font-semibold text-gray-700 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded transition-colors"
            >
                {format(viewDate, 'MMMM')}
            </span>
            <span 
                onClick={toggleYearSelector} 
                className="text-sm font-semibold text-gray-700 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded transition-colors"
            >
                {format(viewDate, 'yyyy')}
            </span>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded text-gray-500">
            <ChevronRight size={16} />
          </button>
          <button onClick={handleNextYear} className="p-1 hover:bg-gray-100 rounded text-gray-500">
            <ChevronsRight size={16} />
          </button>
        </div>
      </div>

      {/* Selectors Overlay */}
      {(showMonthSelector || showYearSelector) && (
        <div className="absolute top-14 left-0 right-0 bottom-0 bg-white z-10 px-4 overflow-hidden flex flex-col">
            {showMonthSelector && (
                <div className="grid grid-cols-3 gap-2">
                    {months.map((month, index) => (
                        <button
                            key={month}
                            onClick={() => handleMonthSelect(index)}
                            className={clsx(
                                "p-2 text-sm rounded hover:bg-gray-100 transition-colors",
                                index === getMonth(viewDate) ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-700"
                            )}
                        >
                            {month.substring(0, 3)}
                        </button>
                    ))}
                </div>
            )}

            {showYearSelector && (
                <div ref={yearListRef} className="h-full overflow-y-auto grid grid-cols-4 gap-2 content-start pb-4">
                    {years.map((year) => (
                        <button
                            key={year}
                            data-year={year}
                            onClick={() => handleYearSelect(year)}
                            className={clsx(
                                "p-2 text-sm rounded hover:bg-gray-100 transition-colors",
                                year === currentYear ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-700"
                            )}
                        >
                            {year}
                        </button>
                    ))}
                </div>
            )}
        </div>
      )}

      {/* Calendar Grid (only show if selectors are hidden) */}
      {!showMonthSelector && !showYearSelector && (
        <>
            <div className="grid grid-cols-7 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-400">
                    {day}
                </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2">
                {days.map((day) => (
                <button
                    key={day.toISOString()}
                    onClick={() => handleDateClick(day)}
                    className={clsx(
                    'w-8 h-8 mx-auto flex items-center justify-center rounded-full text-sm transition-colors',
                    !isSameMonth(day, viewDate) && 'text-gray-300',
                    isSameMonth(day, viewDate) && !isSameDay(day, currentDate) && 'text-gray-700 hover:bg-gray-100',
                    isSameDay(day, currentDate) && 'bg-blue-600 text-white font-semibold shadow-sm',
                    isToday(day) && !isSameDay(day, currentDate) && 'text-blue-600 font-semibold bg-blue-50'
                    )}
                >
                    {format(day, 'd')}
                </button>
                ))}
            </div>
        </>
      )}
    </div>
  );
};
