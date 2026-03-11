import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, format, addDays, isSameDay, isSameMonth, startOfDay, endOfDay } from 'date-fns';

export const getWeekDays = (date: Date) => {
  const start = startOfWeek(date, { weekStartsOn: 0 });
  const end = endOfWeek(date, { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
};

export const getMonthDays = (date: Date) => {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
};

export const formatTime = (date: Date) => {
  return format(date, 'h:mm a');
};

export const isToday = (date: Date) => {
  return isSameDay(date, new Date());
};

export const getDayEvents = (events: any[], date: Date) => {
  return events.filter(event => 
    (event.start >= startOfDay(date) && event.start < endOfDay(date)) ||
    (event.end > startOfDay(date) && event.end <= endOfDay(date)) ||
    (event.start < startOfDay(date) && event.end > endOfDay(date))
  );
};
