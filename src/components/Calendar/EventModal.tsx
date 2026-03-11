import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar as CalendarIcon, Clock, Check, ChevronDown } from 'lucide-react';
import { CalendarEvent } from '../../types/calendar';
import { format, addHours, setHours, setMinutes, isSameDay } from 'date-fns';
import { clsx } from 'clsx';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Partial<CalendarEvent>) => void;
  initialEvent?: Partial<CalendarEvent>;
  position?: { x: number; y: number };
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialEvent,
  position,
}) => {
  const [title, setTitle] = useState('');
  const [calendarId, setCalendarId] = useState('bryntum');
  const [allDay, setAllDay] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState(new Date());
  const [endTime, setEndTime] = useState('10:00');
  const [recurrence, setRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialEvent) {
      setTitle(initialEvent.title || '');
      setCalendarId(initialEvent.calendarId || 'bryntum');
      setAllDay(initialEvent.allDay || false);
      
      const start = initialEvent.start || new Date();
      const end = initialEvent.end || addHours(start, 1);
      
      setStartDate(start);
      setStartTime(format(start, 'HH:mm'));
      setEndDate(end);
      setEndTime(format(end, 'HH:mm'));
      setRecurrence(initialEvent.recurrence || 'none');
    }
  }, [isOpen, initialEvent]);

  // Focus trap and click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    const start = setMinutes(setHours(startDate, startHour), startMinute);
    const end = setMinutes(setHours(endDate, endHour), endMinute);

    onSave({
      ...initialEvent,
      title: title || '(No Title)',
      calendarId,
      allDay,
      start,
      end,
      recurrence,
      color: calendarId === 'bryntum' ? 'bg-orange-500' : 'bg-blue-500', // Simple color logic
    });
    onClose();
  };

  const modalStyle: React.CSSProperties = position
    ? {
        position: 'fixed',
        left: Math.min(position.x, window.innerWidth - 400), // Prevent overflow right
        top: Math.min(position.y, window.innerHeight - 500), // Prevent overflow bottom
      }
    : {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={!position ? { backgroundColor: 'rgba(0,0,0,0.2)' } : { pointerEvents: 'none' }}>
      <div
        ref={modalRef}
        style={{ ...modalStyle, pointerEvents: 'auto' }}
        className="bg-white rounded-lg shadow-xl border border-gray-200 w-[400px] overflow-hidden animate-in fade-in zoom-in duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Edit</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Title Input */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
              autoFocus
            />
          </div>

          {/* Calendar Select */}
          <div className="relative">
             <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 bg-orange-500 rounded-sm"></div>
             <select
               value={calendarId}
               onChange={(e) => setCalendarId(e.target.value)}
               className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 text-sm appearance-none bg-white"
             >
               <option value="bryntum">Bryntum team</option>
               <option value="personal">Personal</option>
             </select>
             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
          </div>

          <div className="h-px bg-gray-100 my-2" />

          {/* All Day Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">All Day</span>
            <button
              onClick={() => setAllDay(!allDay)}
              className={clsx(
                "w-10 h-5 rounded-full relative transition-colors duration-200 ease-in-out",
                allDay ? "bg-blue-500" : "bg-gray-300"
              )}
            >
              <div
                className={clsx(
                  "w-3 h-3 bg-white rounded-full absolute top-1 transition-transform duration-200 ease-in-out shadow-sm",
                  allDay ? "left-6" : "left-1"
                )}
              />
            </button>
          </div>

          {/* Start Date/Time */}
          <div className="grid grid-cols-2 gap-3">
             <div className="relative">
               <CalendarIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
               <input
                 type="date"
                 value={format(startDate, 'yyyy-MM-dd')}
                 onChange={(e) => setStartDate(new Date(e.target.value))}
                 className="w-full pl-8 pr-2 py-1.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:outline-none"
               />
             </div>
             {!allDay && (
               <div className="relative">
                 <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                 <input
                   type="time"
                   value={startTime}
                   onChange={(e) => setStartTime(e.target.value)}
                   className="w-full pl-8 pr-2 py-1.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:outline-none"
                 />
               </div>
             )}
          </div>

          {/* End Date/Time */}
          <div className="grid grid-cols-2 gap-3">
             <div className="relative">
               <CalendarIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
               <input
                 type="date"
                 value={format(endDate, 'yyyy-MM-dd')}
                 onChange={(e) => setEndDate(new Date(e.target.value))}
                 className="w-full pl-8 pr-2 py-1.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:outline-none"
               />
             </div>
             {!allDay && (
               <div className="relative">
                 <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                 <input
                   type="time"
                   value={endTime}
                   onChange={(e) => setEndTime(e.target.value)}
                   className="w-full pl-8 pr-2 py-1.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:outline-none"
                 />
               </div>
             )}
          </div>

          {/* Recurrence */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600 w-16">Repeat</label>
            <div className="relative flex-1">
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as any)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 focus:outline-none appearance-none bg-white"
              >
                <option value="none">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm transition-colors flex items-center gap-1"
          >
            <Check size={16} />
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
