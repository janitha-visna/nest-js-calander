type EventHandler<T = any> = (data: T) => void;

class EventBus {
  private listeners: { [key: string]: EventHandler[] } = {};

  on<T>(event: string, callback: EventHandler<T>): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off<T>(event: string, callback: EventHandler<T>): void {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
  }

  emit<T>(event: string, data: T): void {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach((callback) => callback(data));
  }
}

export const calendarBus = new EventBus();
