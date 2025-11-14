export interface Participant {
  name: string;
  color: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  organizer: string;
  location: string;
  status: 'pending' | 'accepted' | 'declined' | 'maybe';
  date: string; // YYYY-MM-DD format
  duration: string; // e.g., "10min", "1hr 30min"
  isAllDay?: boolean;
  organizerColor?: string;
  participants?: Participant[];
  type?: 'event' | 'work' | 'break';
}

export type ViewType = 'today' | 'week' | 'month' | 'year';
