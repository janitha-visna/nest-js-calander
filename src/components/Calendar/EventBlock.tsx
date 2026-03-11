import React from 'react';
import { CalendarEvent } from '../../types/calendar';
import { useEventDrag } from '../../hooks/useDragDrop';
import { formatTime } from '../../utils/dateUtils';
import { calendarBus } from './EventBus';
import { clsx } from 'clsx';

interface EventBlockProps {
  event: CalendarEvent;
  style?: React.CSSProperties;
  className?: string;
  onClick?: (event: CalendarEvent) => void;
  children?: React.ReactNode;
}

export const EventBlock: React.FC<EventBlockProps> = ({ event, style, className, onClick, children }) => {
  const { isDragging, drag } = useEventDrag(event);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClick) onClick(event);
    calendarBus.emit('eventClick', event);
  };

  return (
    <div
      ref={drag as unknown as React.RefObject<HTMLDivElement>}
      style={{ ...style, opacity: isDragging ? 0.5 : 1 }}
      className={clsx(
        'absolute rounded-md px-2 py-1 text-xs text-white overflow-hidden cursor-pointer hover:brightness-110 transition-all shadow-sm border border-white/20',
        event.color || 'bg-blue-500',
        className
      )}
      onClick={handleClick}
    >
      {children ? (
        children
      ) : (
        <>
          <div className="font-semibold truncate">{event.title}</div>
          <div className="text-[10px] opacity-90 truncate">
            {formatTime(event.start)} - {formatTime(event.end)}
          </div>
        </>
      )}
    </div>
  );
};
