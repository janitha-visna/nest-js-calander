import React, { useMemo } from 'react';
import { CalendarEvent } from '../../types/calendar';
import { format, isSameDay, addMonths, startOfDay, compareAsc } from 'date-fns';
import { clsx } from 'clsx';

interface AgendaViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({ currentDate, events, onEventClick }) => {
  // Filter events: from today up to 2 months ahead
  const agendaEvents = useMemo(() => {
    const start = startOfDay(currentDate);
    const end = addMonths(start, 2);
    
    return events
      .filter(e => e.start >= start && e.start <= end)
      .sort((a, b) => compareAsc(a.start, b.start));
  }, [events, currentDate]);

  // Group by date for display
  const groupedEvents = useMemo(() => {
    const groups: { date: Date; events: CalendarEvent[] }[] = [];
    let currentGroup: { date: Date; events: CalendarEvent[] } | null = null;

    agendaEvents.forEach(event => {
      const eventDate = startOfDay(event.start);
      if (!currentGroup || !isSameDay(currentGroup.date, eventDate)) {
        currentGroup = { date: eventDate, events: [] };
        groups.push(currentGroup);
      }
      currentGroup.events.push(event);
    });
    return groups;
  }, [agendaEvents]);

  if (groupedEvents.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        No upcoming events
      </div>
    );
  }

  return (
    <div className="h-full bg-white overflow-y-auto w-full">
      {groupedEvents.map((group) => (
        <div key={group.date.toISOString()}>
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center sticky top-0 z-10">
            <span className="font-semibold text-gray-700 text-sm">
              {format(group.date, 'EEEE, MMMM d, yyyy')}
            </span>
          </div>
          <div>
            {group.events.map((event) => (
              <div 
                key={event.id}
                className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors flex items-center gap-4"
                onClick={() => onEventClick(event)}
              >
                <div className="flex flex-col w-24 shrink-0 text-right">
                  <span className="text-sm font-medium text-gray-900">
                    {format(event.start, 'h:mm a')}
                  </span>
                  <span className="text-xs text-gray-500">
                    {format(event.end, 'h:mm a')}
                  </span>
                </div>
                <div className={`w-1 h-10 rounded-full shrink-0 ${event.color || 'bg-blue-500'}`} />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">{event.title}</h4>
                  {event.description && (
                    <p className="text-xs text-gray-500 truncate">{event.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
