import React, { useMemo } from 'react';
import { CalendarEvent } from '../../types/calendar';
import { format, startOfYear, endOfYear, eachMonthOfInterval, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, setMonth, setYear } from 'date-fns';
import { clsx } from 'clsx';
import { calendarBus } from './EventBus';

interface YearViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onDateSelect: (date: Date) => void;
  onMonthSelect: (date: Date) => void;
}

export const YearView: React.FC<YearViewProps> = ({ currentDate, events, onDateSelect, onMonthSelect }) => {
  const yearStart = startOfYear(currentDate);
  const yearEnd = endOfYear(currentDate);
  const months = eachMonthOfInterval({ start: yearStart, end: yearEnd });

  return (
    <div className="h-full overflow-y-auto bg-white p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {months.map((month) => (
          <YearMonth
            key={month.toISOString()}
            month={month}
            currentDate={currentDate}
            events={events}
            onDateSelect={onDateSelect}
            onMonthSelect={onMonthSelect}
          />
        ))}
      </div>
    </div>
  );
};

interface YearMonthProps {
  month: Date;
  currentDate: Date;
  events: CalendarEvent[];
  onDateSelect: (date: Date) => void;
  onMonthSelect: (date: Date) => void;
}

const YearMonth: React.FC<YearMonthProps> = React.memo(({ month, currentDate, events, onDateSelect, onMonthSelect }) => {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayIndex = monthStart.getDay(); // 0 = Sunday

  // Filter events for this month only to avoid checking all events for every day
  const monthEvents = useMemo(() => {
    return events.filter(e => isSameMonth(e.start, month));
  }, [events, month]);

  // Quick lookup for days with events
  const daysWithEvents = useMemo(() => {
    const set = new Set<string>();
    monthEvents.forEach(e => {
      set.add(format(e.start, 'yyyy-MM-dd'));
    });
    return set;
  }, [monthEvents]);

  const handleMonthClick = () => {
    onMonthSelect(month);
  };

  return (
    <div className="flex flex-col">
      <h3 
        className="text-sm font-semibold text-gray-900 mb-2 cursor-pointer hover:text-blue-600 transition-colors"
        onClick={handleMonthClick}
      >
        {format(month, 'MMMM')}
      </h3>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
          <div key={d} className="text-[10px] text-gray-400 font-medium">{d}</div>
        ))}
        
        {/* Empty cells for start offset */}
        {Array.from({ length: startDayIndex }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const hasEvent = daysWithEvents.has(dateStr);
          const isSelected = isSameDay(day, currentDate);
          
          return (
            <div 
              key={dateStr}
              onClick={() => onDateSelect(day)}
              className={clsx(
                "h-6 w-6 mx-auto flex items-center justify-center text-xs rounded-full cursor-pointer transition-colors relative",
                isSelected ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-700",
                hasEvent && !isSelected && "font-semibold"
              )}
            >
              {format(day, 'd')}
              {hasEvent && !isSelected && (
                <div className="absolute bottom-0.5 w-1 h-1 bg-blue-400 rounded-full" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
