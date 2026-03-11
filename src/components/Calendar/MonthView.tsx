import React from 'react';
import { CalendarEvent } from '../../types/calendar';
import { getMonthDays, isToday } from '../../utils/dateUtils';
import { format, isSameDay, isSameMonth, startOfMonth, setMinutes, setHours } from 'date-fns';
import { EventBlock } from './EventBlock';
import { clsx } from 'clsx';
import { useDrop } from 'react-dnd';
import { ItemTypes } from '../../hooks/useDragDrop';
import { calendarBus } from './EventBus';

interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventUpdate: (event: CalendarEvent) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({ currentDate, events, onEventUpdate }) => {
  const days = getMonthDays(currentDate);
  const monthStart = startOfMonth(currentDate);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 grid-rows-5 flex-1 auto-rows-fr">
        {days.map((day) => {
          const dayEvents = events.filter((e) => isSameDay(e.start, day));
          return (
            <MonthCell
              key={day.toISOString()}
              date={day}
              currentMonth={monthStart}
              events={dayEvents}
              onEventUpdate={onEventUpdate}
            />
          );
        })}
      </div>
    </div>
  );
};

const MonthCell: React.FC<{
  date: Date;
  currentMonth: Date;
  events: CalendarEvent[];
  onEventUpdate: (e: CalendarEvent) => void;
}> = ({ date, currentMonth, events, onEventUpdate }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.EVENT,
    drop: (item: { originalEvent: CalendarEvent }) => {
      // Keep time, change date
      const newStart = new Date(date);
      newStart.setHours(item.originalEvent.start.getHours());
      newStart.setMinutes(item.originalEvent.start.getMinutes());
      
      const newEnd = new Date(date);
      newEnd.setHours(item.originalEvent.end.getHours());
      newEnd.setMinutes(item.originalEvent.end.getMinutes());

      onEventUpdate({ ...item.originalEvent, start: newStart, end: newEnd });
      calendarBus.emit('eventDrop', { event: item.originalEvent, newStart, newEnd });
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent parent handlers
    
    // Default to 9 AM for month view clicks
    const startDate = setMinutes(setHours(date, 9), 0);
    
    calendarBus.emit('cellContextMenu', { 
      date: startDate, 
      x: e.clientX, 
      y: e.clientY 
    });
  };

  return (
    <div
      ref={drop as unknown as React.RefObject<HTMLDivElement>}
      onContextMenu={handleContextMenu}
      className={clsx(
        'border-b border-r border-gray-100 p-1 min-h-[100px] flex flex-col transition-colors',
        !isSameMonth(date, currentMonth) && 'bg-gray-50/50 text-gray-400',
        isOver && 'bg-blue-50'
      )}
    >
      <div className="flex justify-center mb-1">
        <span
          className={clsx(
            'text-xs w-6 h-6 flex items-center justify-center rounded-full',
            isToday(date)
              ? 'bg-blue-600 text-white font-bold shadow-sm'
              : 'text-gray-700 font-medium'
          )}
        >
          {format(date, 'd')}
        </span>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto max-h-[100px]">
        {events.slice(0, 4).map((event) => (
          <EventBlock
            key={event.id}
            event={event}
            className="relative !static !w-full !h-auto !transform-none !left-0 !top-0 mb-1"
          >
            <div className="flex items-center gap-1 px-1">
              <div className={clsx("w-1.5 h-1.5 rounded-full bg-white/80 shrink-0")} />
              <span className="truncate text-[10px] font-medium leading-tight">
                {format(event.start, 'h:mm a')} {event.title}
              </span>
            </div>
          </EventBlock>
        ))}
        {events.length > 4 && (
          <div className="text-[10px] text-gray-500 text-center font-medium hover:text-blue-600 cursor-pointer">
            + {events.length - 4} more
          </div>
        )}
      </div>
    </div>
  );
};
