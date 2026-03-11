import { useMemo } from 'react';
import { CalendarEvent } from '../types/calendar';
import { calculateEventLayout } from '../utils/overlapUtils';

export function useEventLayout(events: CalendarEvent[]) {
  return useMemo(() => calculateEventLayout(events), [events]);
}
