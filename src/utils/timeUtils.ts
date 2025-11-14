import { CalendarEvent } from '../types/calendar';

export const WORK_DAY_START = '09:00';
export const WORK_DAY_END = '18:00';

export interface FreeTimeSlot {
  startTime: string;
  endTime: string;
  duration: string;
  durationMinutes: number;
}

/**
 * Convert time string (HH:MM) to minutes since midnight
 */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight to time string (HH:MM)
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Format duration in minutes to human-readable string
 */
export function formatDuration(minutes: number): string {
  if (minutes === 0) return '0min';
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  let result = '';
  if (hours > 0) result += `${hours}hr `;
  if (mins > 0) result += `${mins}min`;
  
  return result.trim();
}

/**
 * Calculate free time slots between events in a day
 * Note: ALL events (including breaks) occupy time and reduce free slots
 */
export function calculateFreeTime(events: CalendarEvent[]): FreeTimeSlot[] {
  // Include ALL events for free time calculation (breaks occupy time too)
  if (events.length === 0) {
    // Entire day is free
    const startMinutes = timeToMinutes(WORK_DAY_START);
    const endMinutes = timeToMinutes(WORK_DAY_END);
    const durationMinutes = endMinutes - startMinutes;
    
    return [{
      startTime: WORK_DAY_START,
      endTime: WORK_DAY_END,
      duration: formatDuration(durationMinutes),
      durationMinutes
    }];
  }

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => 
    timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  const freeSlots: FreeTimeSlot[] = [];
  const workDayStart = timeToMinutes(WORK_DAY_START);
  const workDayEnd = timeToMinutes(WORK_DAY_END);

  // Check for free time before first event
  const firstEventStart = timeToMinutes(sortedEvents[0].startTime);
  if (firstEventStart > workDayStart) {
    const durationMinutes = firstEventStart - workDayStart;
    freeSlots.push({
      startTime: WORK_DAY_START,
      endTime: sortedEvents[0].startTime,
      duration: formatDuration(durationMinutes),
      durationMinutes
    });
  }

  // Check for free time between events
  for (let i = 0; i < sortedEvents.length - 1; i++) {
    const currentEventEnd = timeToMinutes(sortedEvents[i].endTime);
    const nextEventStart = timeToMinutes(sortedEvents[i + 1].startTime);
    
    if (nextEventStart > currentEventEnd) {
      const durationMinutes = nextEventStart - currentEventEnd;
      freeSlots.push({
        startTime: sortedEvents[i].endTime,
        endTime: sortedEvents[i + 1].startTime,
        duration: formatDuration(durationMinutes),
        durationMinutes
      });
    }
  }

  // Check for free time after last event
  const lastEventEnd = timeToMinutes(sortedEvents[sortedEvents.length - 1].endTime);
  if (lastEventEnd < workDayEnd) {
    const durationMinutes = workDayEnd - lastEventEnd;
    freeSlots.push({
      startTime: sortedEvents[sortedEvents.length - 1].endTime,
      endTime: WORK_DAY_END,
      duration: formatDuration(durationMinutes),
      durationMinutes
    });
  }

  return freeSlots;
}

/**
 * Calculate total free time in a day
 * Available time = Total work day - Busy time - Break time
 */
export function calculateTotalFreeTime(events: CalendarEvent[]): { duration: string; durationMinutes: number } {
  const workDayStart = timeToMinutes(WORK_DAY_START);
  const workDayEnd = timeToMinutes(WORK_DAY_END);
  const totalWorkDayMinutes = workDayEnd - workDayStart; // 9 hours = 540 minutes
  
  // Calculate total busy time (events + work, excluding breaks)
  const busyTime = calculateTotalBusyTime(events);
  
  // Calculate total break time
  const breakTime = calculateTotalBreakTime(events);
  
  // Available time = Total work day - Busy time - Break time
  // Ensure it doesn't go negative
  const totalMinutes = Math.max(0, totalWorkDayMinutes - busyTime.durationMinutes - breakTime.durationMinutes);
  
  return {
    duration: formatDuration(totalMinutes),
    durationMinutes: totalMinutes
  };
}

/**
 * Calculate total busy time in a day (within working hours only)
 * Note: Break events are excluded from this calculation
 */
export function calculateTotalBusyTime(events: CalendarEvent[]): { duration: string; durationMinutes: number } {
  const workDayStart = timeToMinutes(WORK_DAY_START);
  const workDayEnd = timeToMinutes(WORK_DAY_END);
  
  // Filter out break events for busy time calculation
  const nonBreakEvents = events.filter(event => event.type !== 'break');
  
  const totalMinutes = nonBreakEvents.reduce((sum, event) => {
    const start = timeToMinutes(event.startTime);
    const end = timeToMinutes(event.endTime);
    
    // Only count time within working hours (09:00-18:00)
    const effectiveStart = Math.max(start, workDayStart);
    const effectiveEnd = Math.min(end, workDayEnd);
    
    // Only add if there's overlap with working hours
    if (effectiveEnd > effectiveStart) {
      return sum + (effectiveEnd - effectiveStart);
    }
    
    return sum;
  }, 0);
  
  return {
    duration: formatDuration(totalMinutes),
    durationMinutes: totalMinutes
  };
}

/**
 * Calculate overtime (every minute after 18:00)
 * Note: Break events are excluded from this calculation
 */
export function calculateOvertime(events: CalendarEvent[]): { duration: string; durationMinutes: number } {
  const workDayEnd = timeToMinutes(WORK_DAY_END); // 18:00 = 1080 minutes
  
  // Filter out break events for overtime calculation
  const nonBreakEvents = events.filter(event => event.type !== 'break');
  
  const totalOvertimeMinutes = nonBreakEvents.reduce((sum, event) => {
    const eventEnd = timeToMinutes(event.endTime);
    
    // If event ends after work day end, calculate overtime
    if (eventEnd > workDayEnd) {
      const eventStart = timeToMinutes(event.startTime);
      
      // If event starts after work day end, entire event is overtime
      if (eventStart >= workDayEnd) {
        return sum + (eventEnd - eventStart);
      }
      
      // If event starts before work day end but ends after, only count the part after 18:00
      return sum + (eventEnd - workDayEnd);
    }
    
    return sum;
  }, 0);
  
  return {
    duration: formatDuration(totalOvertimeMinutes),
    durationMinutes: totalOvertimeMinutes
  };
}

/**
 * Calculate total break time in a day (within working hours only)
 */
export function calculateTotalBreakTime(events: CalendarEvent[]): { duration: string; durationMinutes: number } {
  const workDayStart = timeToMinutes(WORK_DAY_START);
  const workDayEnd = timeToMinutes(WORK_DAY_END);
  
  // Filter only break events
  const breakEvents = events.filter(event => event.type === 'break');
  
  const totalMinutes = breakEvents.reduce((sum, event) => {
    const start = timeToMinutes(event.startTime);
    const end = timeToMinutes(event.endTime);
    
    // Only count time within working hours (09:00-18:00)
    const effectiveStart = Math.max(start, workDayStart);
    const effectiveEnd = Math.min(end, workDayEnd);
    
    // Only add if there's overlap with working hours
    if (effectiveEnd > effectiveStart) {
      return sum + (effectiveEnd - effectiveStart);
    }
    
    return sum;
  }, 0);
  
  return {
    duration: formatDuration(totalMinutes),
    durationMinutes: totalMinutes
  };
}

/**
 * Check if an event is overtime (extends beyond working hours)
 */
export function isEventOvertime(event: CalendarEvent): boolean {
  const workDayEnd = timeToMinutes(WORK_DAY_END);
  const eventEnd = timeToMinutes(event.endTime);
  
  // Event is overtime if it ends after 18:00
  return eventEnd > workDayEnd;
}
