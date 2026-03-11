import React from 'react';
import { CalendarViewType } from '../../types/calendar';
import { format, addWeeks, subWeeks, addMonths, subMonths, addDays, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarHeaderProps {
  currentView: CalendarViewType;
  currentDate: Date;
  onViewChange: (view: CalendarViewType) => void;
  onDateChange: (date: Date) => void;
  onAddEvent: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentView,
  currentDate,
  onViewChange,
  onDateChange,
  onAddEvent,
}) => {
  const handlePrev = () => {
    if (currentView === 'day') onDateChange(subDays(currentDate, 1));
    if (currentView === 'week') onDateChange(subWeeks(currentDate, 1));
    if (currentView === 'month') onDateChange(subMonths(currentDate, 1));
  };

  const handleNext = () => {
    if (currentView === 'day') onDateChange(addDays(currentDate, 1));
    if (currentView === 'week') onDateChange(addWeeks(currentDate, 1));
    if (currentView === 'month') onDateChange(addMonths(currentDate, 1));
  };

  const handleToday = () => onDateChange(new Date());

  const getTitle = () => {
    if (currentView === 'day') return format(currentDate, 'MMMM d, yyyy');
    if (currentView === 'week') return `Week of ${format(currentDate, 'MMM d, yyyy')}`;
    return format(currentDate, 'MMMM yyyy');
  };

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white shadow-sm z-10">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-gray-800">
           <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
             <CalendarIcon size={20} />
           </div>
           <h1 className="text-xl font-bold tracking-tight">Calendar</h1>
        </div>
        
        <div className="h-6 w-px bg-gray-200 mx-2" />

        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={handlePrev}
            className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-1 text-sm font-medium text-gray-700 hover:bg-white hover:shadow-sm rounded-md transition-all"
          >
            Today
          </button>
          <button
            onClick={handleNext}
            className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <h2 className="text-lg font-semibold text-gray-800 min-w-[200px]">{getTitle()}</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex bg-gray-100 p-1 rounded-lg">
          {(['day', 'week', 'month', 'year', 'agenda'] as CalendarViewType[]).map((view) => (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all capitalize ${
                currentView === view
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {view}
            </button>
          ))}
        </div>
        
        <button
          onClick={onAddEvent}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center gap-2"
        >
          <span>+ Add Event</span>
        </button>
      </div>
    </div>
  );
};
