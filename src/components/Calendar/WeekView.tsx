import React, { useRef } from 'react';
import { CalendarEvent } from '../../types/calendar';
import { getWeekDays, isToday, formatTime } from '../../utils/dateUtils';
import { format, isSameDay, addMinutes, differenceInMinutes, setHours, setMinutes } from 'date-fns';
import { clsx } from 'clsx';
import { useEventLayout } from '../../hooks/useEventLayout';
import { EventBlock } from './EventBlock';
import { useDrop } from 'react-dnd';
import { ItemTypes } from '../../hooks/useDragDrop';
import { calendarBus } from './EventBus';

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventUpdate: (event: CalendarEvent) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({ currentDate, events, onEventUpdate }) => {
  const weekDays = getWeekDays(currentDate);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      {/* Header */}
      <div className="flex border-b border-gray-200 ml-12">
        {weekDays.map((day) => (
          <div
            key={day.toISOString()}
            className={clsx(
              "flex-1 py-3 text-center border-l border-gray-100 first:border-l-0",
              isToday(day) ? "bg-blue-50/50" : ""
            )}
          >
            <div className={clsx("text-xs font-medium uppercase", isToday(day) ? "text-blue-600" : "text-gray-500")}>
              {format(day, 'EEE')}
            </div>
            <div className={clsx(
              "text-xl font-semibold mt-1 w-8 h-8 mx-auto flex items-center justify-center rounded-full",
              isToday(day) ? "bg-blue-600 text-white shadow-sm" : "text-gray-900"
            )}>
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto relative flex">
        {/* Time Labels Column (Shared) */}
        <div className="w-12 flex-shrink-0 border-r border-gray-200 bg-white z-20 sticky left-0">
           {Array.from({ length: 24 }, (_, i) => (
             <div key={i} className="h-[60px] text-xs text-gray-400 text-right pr-2 -mt-2.5 relative">
               {i === 0 ? '' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`}
             </div>
           ))}
        </div>

        {/* Day Columns */}
        <div className="flex flex-1 min-w-[800px]"> {/* min-w to ensure horizontal scroll on small screens */}
          {weekDays.map((day) => {
             const dayEvents = events.filter(e => isSameDay(e.start, day));
             return (
               <div key={day.toISOString()} className="flex-1 border-r border-gray-100 min-w-[120px] relative">
                  {/* Reuse DayView logic but strip the time labels since we have a shared one */}
                  <WeekDayColumn date={day} events={dayEvents} onEventUpdate={onEventUpdate} />
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};

// Simplified DayView for WeekView columns
const WeekDayColumn: React.FC<{ date: Date; events: CalendarEvent[]; onEventUpdate: (e: CalendarEvent) => void }> = ({ date, events, onEventUpdate }) => {
  const layoutEvents = useEventLayout(events);
  const containerRef = useRef<HTMLDivElement>(null);

  const [, drop] = useDrop(() => ({
    accept: ItemTypes.EVENT,
    drop: (item: { id: string; originalEvent: CalendarEvent }, monitor) => {
      const offset = monitor.getClientOffset();
      const container = containerRef.current;
      if (!offset || !container) return;

      const rect = container.getBoundingClientRect();
      const relativeY = offset.y - rect.top + container.scrollTop;
      const percentageY = Math.min(Math.max(relativeY / rect.height, 0), 1); // Use rect.height here as container isn't scrolling individually
      
      const totalMinutes = 24 * 60;
      const startMinutes = Math.floor(percentageY * totalMinutes);
      const roundedStartMinutes = Math.round(startMinutes / 15) * 15;

      const newStart = setMinutes(setHours(date, 0), roundedStartMinutes);
      const duration = differenceInMinutes(item.originalEvent.end, item.originalEvent.start);
      const newEnd = addMinutes(newStart, duration);

      onEventUpdate({ ...item.originalEvent, start: newStart, end: newEnd });
      calendarBus.emit('eventDrop', { event: item.originalEvent, newStart, newEnd });
    },
  }));

  const setRefs = (element: HTMLDivElement) => {
    containerRef.current = element;
    drop(element);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    // In WeekView column, the container height is fixed (1440px) or relative to parent.
    // The WeekDayColumn has h-[1440px], so we can use nativeEvent.offsetY or similar, 
    // but clientY calculation is safer across browsers if we have the rect.
    
    // Note: WeekDayColumn is inside a scrolling container in WeekView, but here we are inside the column itself.
    // However, the click event bubbles. We want the position relative to THIS column.
    
    const relativeY = e.clientY - rect.top; // We don't add scrollTop here because the column itself isn't scrolling, the parent is. 
    // Wait, if the parent scrolls, rect.top changes. So e.clientY - rect.top gives position relative to the visible top of the element.
    // If the element is 1440px tall and partially scrolled, rect.top will be negative.
    // So e.clientY - rect.top is actually the correct Y coordinate inside the element (0 to 1440).
    
    const percentageY = Math.min(Math.max(relativeY / 1440, 0), 1); // 1440px fixed height
    
    const totalMinutes = 24 * 60;
    const startMinutes = Math.floor(percentageY * totalMinutes);
    const roundedStartMinutes = Math.round(startMinutes / 15) * 15;

    const startDate = setMinutes(setHours(date, 0), roundedStartMinutes);
    
    calendarBus.emit('cellContextMenu', { 
      date: startDate, 
      x: e.clientX, 
      y: e.clientY 
    });
  };

  return (
    <div 
      ref={setRefs} 
      className="relative h-[1440px] w-full"
      onContextMenu={handleContextMenu}
    > {/* Fixed height for 24h */}
      {/* Grid Lines */}
      {Array.from({ length: 24 }).map((_, i) => (
        <div key={i} className="absolute w-full border-t border-gray-50 h-[60px]" style={{ top: `${i * 60}px` }}></div>
      ))}
      
      {layoutEvents.map((event) => (
        <EventBlock
          key={event.id}
          event={event}
          style={{
            top: `${event.top}%`,
            height: `${event.height}%`,
            left: `${event.left}%`,
            width: `${event.width}%`,
          }}
        />
      ))}
    </div>
  );
};
