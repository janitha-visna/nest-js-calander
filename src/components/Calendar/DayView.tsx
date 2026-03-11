import React, { useRef } from 'react';
import { CalendarEvent } from '../../types/calendar';
import { useEventLayout } from '../../hooks/useEventLayout';
import { EventBlock } from './EventBlock';
import { useDrop } from 'react-dnd';
import { ItemTypes } from '../../hooks/useDragDrop';
import { addMinutes, differenceInMinutes, setHours, setMinutes, startOfDay } from 'date-fns';
import { calendarBus } from './EventBus';

interface DayViewProps {
  date: Date;
  events: CalendarEvent[];
  onEventUpdate: (event: CalendarEvent) => void;
}

export const DayView: React.FC<DayViewProps> = ({ date, events, onEventUpdate }) => {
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
      const percentageY = Math.min(Math.max(relativeY / container.scrollHeight, 0), 1);
      
      const totalMinutes = 24 * 60;
      const startMinutes = Math.floor(percentageY * totalMinutes);
      // Round to nearest 15 minutes
      const roundedStartMinutes = Math.round(startMinutes / 15) * 15;

      const newStart = setMinutes(setHours(date, 0), roundedStartMinutes);
      const duration = differenceInMinutes(item.originalEvent.end, item.originalEvent.start);
      const newEnd = addMinutes(newStart, duration);

      onEventUpdate({ ...item.originalEvent, start: newStart, end: newEnd });
      calendarBus.emit('eventDrop', { event: item.originalEvent, newStart, newEnd });
    },
  }));

  // Combine refs
  const setRefs = (element: HTMLDivElement) => {
    containerRef.current = element;
    drop(element);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const relativeY = e.clientY - rect.top + container.scrollTop;
    const percentageY = Math.min(Math.max(relativeY / container.scrollHeight, 0), 1);
    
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

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      <div 
        className="flex-1 overflow-y-auto relative" 
        ref={setRefs}
        onContextMenu={handleContextMenu}
      >
        {/* Grid Lines */}
        <div className="absolute inset-0 w-full h-[1440px]"> {/* 1440px = 1px per minute scale for simplicity, or just fit content */}
           {hours.map((hour) => (
            <div key={hour} className="absolute w-full border-t border-gray-100 flex" style={{ top: `${(hour / 24) * 100}%`, height: `${(1 / 24) * 100}%` }}>
              <span className="w-12 text-xs text-gray-400 -mt-2.5 bg-white pr-2 text-right sticky left-0 z-10">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </span>
              <div className="flex-1 border-l border-gray-100 h-full"></div>
            </div>
          ))}
        </div>

        {/* Events */}
        <div className="absolute inset-0 w-full h-full ml-12">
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
      </div>
    </div>
  );
};
