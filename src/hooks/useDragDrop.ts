import { useDrag } from 'react-dnd';
import { CalendarEvent } from '../types/calendar';

export const ItemTypes = {
  EVENT: 'event',
};

export function useEventDrag(event: CalendarEvent) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.EVENT,
    item: { id: event.id, type: ItemTypes.EVENT, originalEvent: event },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return { isDragging, drag };
}
