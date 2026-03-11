import { CalendarEvent } from '../types/calendar';

export interface LayoutEvent extends CalendarEvent {
  top: number;
  height: number;
  left: number;
  width: number;
}

/**
 * Calculates the layout for overlapping events in a single day column.
 * Returns events with top, height, left, and width percentages.
 */
export function calculateEventLayout(
  events: CalendarEvent[],
  containerHeight: number = 1440 // 24 hours * 60 minutes
): LayoutEvent[] {
  if (events.length === 0) return [];

  // Sort events by start time, then by duration (longer first)
  const sortedEvents = [...events].sort((a, b) => {
    if (a.start.getTime() === b.start.getTime()) {
      return (b.end.getTime() - b.start.getTime()) - (a.end.getTime() - a.start.getTime());
    }
    return a.start.getTime() - b.start.getTime();
  });

  const layoutEvents: LayoutEvent[] = sortedEvents.map((event) => {
    const startMinutes = event.start.getHours() * 60 + event.start.getMinutes();
    const endMinutes = event.end.getHours() * 60 + event.end.getMinutes();
    const duration = endMinutes - startMinutes;

    return {
      ...event,
      top: (startMinutes / 1440) * 100,
      height: (duration / 1440) * 100,
      left: 0,
      width: 100,
    };
  });

  // Group overlapping events
  const columns: LayoutEvent[][] = [];
  let lastEventEnding: number | null = null;

  layoutEvents.forEach((event) => {
    if (lastEventEnding !== null && event.start.getTime() >= lastEventEnding) {
      packEvents(columns);
      columns.length = 0;
      lastEventEnding = null;
    }

    let placed = false;
    for (let i = 0; i < columns.length; i++) {
      const col = columns[i];
      if (!collidesWith(col[col.length - 1], event)) {
        col.push(event);
        placed = true;
        break;
      }
    }

    if (!placed) {
      columns.push([event]);
    }

    if (lastEventEnding === null || event.end.getTime() > lastEventEnding) {
      lastEventEnding = event.end.getTime();
    }
  });

  if (columns.length > 0) {
    packEvents(columns);
  }

  return layoutEvents;
}

function packEvents(columns: LayoutEvent[][]) {
  const numColumns = columns.length;
  columns.forEach((col, i) => {
    col.forEach((event) => {
      event.left = (i / numColumns) * 100;
      event.width = 100 / numColumns;
    });
  });
}

function collidesWith(a: LayoutEvent, b: LayoutEvent) {
  return a.end.getTime() > b.start.getTime() && a.start.getTime() < b.end.getTime();
}
