import React, { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useCalendarState } from '../../hooks/useCalendarState';
import { CalendarHeader } from './CalendarHeader';
import { DayView } from './DayView';
import { WeekView } from './WeekView';
import { MonthView } from './MonthView';
import { YearView } from './YearView';
import { AgendaView } from './AgendaView';
import { calendarBus } from './EventBus';
import { CalendarEvent, CalendarViewType } from '../../types/calendar';
import { EventModal } from './EventModal';
import { addHours } from 'date-fns';

import { MiniCalendar } from './MiniCalendar';

export const Calendar: React.FC = () => {
  const { state, dispatch } = useCalendarState();
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    event?: Partial<CalendarEvent>;
    position?: { x: number; y: number };
  }>({ isOpen: false });

  useEffect(() => {
    const handleEventClick = (event: CalendarEvent) => {
      console.log('Event clicked:', event);
      dispatch({ type: 'SELECT_EVENT', payload: event.id });
      // Open modal for editing
      setModalState({
        isOpen: true,
        event: event,
        position: undefined // Center modal for editing
      });
    };

    const handleEventDrop = (data: { event: CalendarEvent; newStart: Date; newEnd: Date }) => {
      console.log('Event dropped:', data);
    };

    const handleContextMenu = (data: { date: Date; x: number; y: number }) => {
      setModalState({
        isOpen: true,
        event: {
          start: data.date,
          end: addHours(data.date, 1),
          title: '',
        },
        position: { x: data.x, y: data.y }
      });
    };

    calendarBus.on('eventClick', handleEventClick);
    calendarBus.on('eventDrop', handleEventDrop);
    calendarBus.on('cellContextMenu', handleContextMenu);

    return () => {
      calendarBus.off('eventClick', handleEventClick);
      calendarBus.off('eventDrop', handleEventDrop);
      calendarBus.off('cellContextMenu', handleContextMenu);
    };
  }, [dispatch]);

  const handleEventUpdate = (updatedEvent: CalendarEvent) => {
    dispatch({ type: 'UPDATE_EVENT', payload: updatedEvent });
  };

  const handleAddEvent = () => {
    const newEvent: CalendarEvent = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Event',
      start: new Date(),
      end: new Date(new Date().getTime() + 60 * 60 * 1000),
      color: 'bg-indigo-500',
    };
    dispatch({ type: 'ADD_EVENT', payload: newEvent });
  };

  const handleModalSave = (eventData: Partial<CalendarEvent>) => {
    if (eventData.id) {
      // Update existing
      dispatch({ type: 'UPDATE_EVENT', payload: eventData as CalendarEvent });
    } else {
      // Create new
      const newEvent: CalendarEvent = {
        ...eventData,
        id: Math.random().toString(36).substr(2, 9),
      } as CalendarEvent;
      dispatch({ type: 'ADD_EVENT', payload: newEvent });
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans">
        <CalendarHeader
          currentView={state.currentView}
          currentDate={state.currentDate}
          onViewChange={(view) => dispatch({ type: 'SET_VIEW', payload: view })}
          onDateChange={(date) => dispatch({ type: 'SET_DATE', payload: date })}
          onAddEvent={() => {
             setModalState({
               isOpen: true,
               event: {
                 start: new Date(),
                 end: addHours(new Date(), 1),
                 title: '',
               },
               position: undefined
             });
          }}
        />

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="hidden md:flex flex-col border-r border-gray-200 bg-white">
            <MiniCalendar 
              currentDate={state.currentDate} 
              onDateSelect={(date) => {
                dispatch({ type: 'SET_DATE', payload: date });
                // If in Year view, switch to Day view on date select? Or Month?
                // Requirement: "If main view is MonthView -> navigate to that month"
                // Requirement: "Clicking a day [in YearView] navigates to DayView"
                // Let's keep it simple: MiniCalendar just updates date. 
                // But if we are in MonthView, updating date automatically navigates to that month because MonthView renders based on currentDate.
              }} 
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-hidden p-4">
            <div className="h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
              {state.currentView === 'day' && (
                <DayView
                  date={state.currentDate}
                  events={state.events}
                  onEventUpdate={handleEventUpdate}
                />
              )}
              {state.currentView === 'week' && (
                <WeekView
                  currentDate={state.currentDate}
                  events={state.events}
                  onEventUpdate={handleEventUpdate}
                />
              )}
              {state.currentView === 'month' && (
                <MonthView
                  currentDate={state.currentDate}
                  events={state.events}
                  onEventUpdate={handleEventUpdate}
                />
              )}
              {state.currentView === 'year' && (
                <YearView
                  currentDate={state.currentDate}
                  events={state.events}
                  onDateSelect={(date) => {
                    dispatch({ type: 'SET_DATE', payload: date });
                    dispatch({ type: 'SET_VIEW', payload: 'day' });
                  }}
                  onMonthSelect={(date) => {
                    dispatch({ type: 'SET_DATE', payload: date });
                    dispatch({ type: 'SET_VIEW', payload: 'month' });
                  }}
                />
              )}
              {state.currentView === 'agenda' && (
                <AgendaView
                  currentDate={state.currentDate}
                  events={state.events}
                  onEventClick={(event) => {
                    dispatch({ type: 'SELECT_EVENT', payload: event.id });
                    setModalState({
                      isOpen: true,
                      event: event,
                      position: undefined
                    });
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <EventModal
          isOpen={modalState.isOpen}
          onClose={() => setModalState({ ...modalState, isOpen: false })}
          onSave={handleModalSave}
          initialEvent={modalState.event}
          position={modalState.position}
        />
      </div>
    </DndProvider>
  );
};
