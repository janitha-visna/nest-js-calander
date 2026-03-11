export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  calendarId?: string;
  color?: string;
  description?: string;
  allDay?: boolean;
  recurrence?: 'none' | 'daily' | 'weekly' | 'monthly';
}

export type CalendarViewType = 'day' | 'week' | 'month' | 'year' | 'agenda';

export interface CalendarState {
  currentView: CalendarViewType;
  currentDate: Date;
  events: CalendarEvent[];
  selectedEventId?: string;
  isDragging?: boolean;
  dragEventId?: string;
}

export type CalendarAction =
  | { type: 'ADD_EVENT'; payload: CalendarEvent }
  | { type: 'UPDATE_EVENT'; payload: CalendarEvent }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'SET_VIEW'; payload: CalendarViewType }
  | { type: 'SET_DATE'; payload: Date }
  | { type: 'SET_DRAGGING'; payload: { isDragging: boolean; eventId?: string } }
  | { type: 'SELECT_EVENT'; payload: string | undefined };
