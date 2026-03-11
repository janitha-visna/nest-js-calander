# React Calendar Application

This is a fully structured React + TypeScript calendar application using Tailwind CSS.

## Features

- **Views**: Day, Week, and Month views.
- **Drag & Drop**: Move events between time slots and days using `react-dnd`.
- **Event Overlap**: Intelligent layout algorithm to handle overlapping events in Day and Week views.
- **State Management**: Centralized state using `useReducer` and custom hooks.
- **Event Bus**: Pub/Sub system for handling cross-component events.
- **Responsive Design**: Built with Tailwind CSS.

## Project Structure

- `/src/components/Calendar/`: Core calendar components.
  - `Calendar.tsx`: Main controller.
  - `DayView.tsx`, `WeekView.tsx`, `MonthView.tsx`: View components.
  - `EventBlock.tsx`: Draggable event component.
  - `EventBus.ts`: Event bus implementation.
- `/src/hooks/`: Custom hooks.
  - `useCalendarState.ts`: State management.
  - `useDragDrop.ts`: Drag and drop logic.
  - `useEventLayout.ts`: Layout calculations.
- `/src/utils/`: Utility functions.
  - `dateUtils.ts`: Date manipulation helpers.
  - `overlapUtils.ts`: Overlap detection algorithm.
- `/src/types/`: TypeScript definitions.

## Usage

The `Calendar` component is the main entry point. It wraps the application in a `DndProvider`.

```tsx
import { Calendar } from './components/Calendar/Calendar';

function App() {
  return <Calendar />;
}
```
