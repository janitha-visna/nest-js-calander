import { useReducer, Dispatch } from 'react';
import { CalendarState, CalendarAction, CalendarEvent } from '../types/calendar';
import { addHours, startOfDay } from 'date-fns';

const initialState: CalendarState = {
  currentView: 'week',
  currentDate: new Date(),
  events: [
    {
      id: '1',
      title: 'Team Meeting',
      start: addHours(startOfDay(new Date()), 10),
      end: addHours(startOfDay(new Date()), 11.5),
      color: 'bg-blue-500',
      description: 'Discuss Q3 goals'
    },
    {
      id: '2',
      title: 'Lunch Break',
      start: addHours(startOfDay(new Date()), 12),
      end: addHours(startOfDay(new Date()), 13),
      color: 'bg-green-500',
    },
    {
      id: '3',
      title: 'Project Review',
      start: addHours(startOfDay(new Date()), 14),
      end: addHours(startOfDay(new Date()), 15),
      color: 'bg-purple-500',
    },
    {
      id: '4',
      title: 'Client Call',
      start: addHours(startOfDay(new Date()), 14.5),
      end: addHours(startOfDay(new Date()), 15.5),
      color: 'bg-red-500',
    }
  ],
};

function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.payload] };
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EVENT':
      return { ...state, events: state.events.filter((e) => e.id !== action.payload) };
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_DATE':
      return { ...state, currentDate: action.payload };
    case 'SET_DRAGGING':
      return {
        ...state,
        isDragging: action.payload.isDragging,
        dragEventId: action.payload.eventId,
      };
    case 'SELECT_EVENT':
      return { ...state, selectedEventId: action.payload };
    default:
      return state;
  }
}

export function useCalendarState() {
  const [state, dispatch] = useReducer(calendarReducer, initialState);
  return { state, dispatch };
}
