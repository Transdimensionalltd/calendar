import { CalendarEvent } from '../types/calendar';
import { getDaysInMonth, getFirstDayOfMonth, isWeekend, isSameDay } from '../utils/dateUtils';

interface MonthViewProps {
  currentDate: Date;
  selectedDate: Date;
  events: CalendarEvent[];
  onDateSelect: (date: Date) => void;
}

export function MonthView({ currentDate, selectedDate, events, onDateSelect }: MonthViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  // Adjust first day: Monday = 0, Sunday = 6
  const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
  
  const weeks = [];
  let currentWeek = [];
  
  // Add days from previous month
  const prevMonthDays = getDaysInMonth(year, month - 1);
  for (let i = adjustedFirstDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const date = new Date(year, month - 1, day);
    currentWeek.push({ day, date, isCurrentMonth: false });
  }
  
  // Add days from current month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    currentWeek.push({ day, date, isCurrentMonth: true });
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Add days from next month
  if (currentWeek.length > 0) {
    const remainingDays = 7 - currentWeek.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      currentWeek.push({ day, date, isCurrentMonth: false });
    }
    weeks.push(currentWeek);
  }
  
  const getEventsForDate = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr).slice(0, 3);
  };
  
  const getMoreEventsCount = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const count = events.filter(e => e.date === dateStr).length;
    return count > 3 ? count - 3 : 0;
  };

  return (
    <>
      {/* Day headers */}
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[533px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Mon</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[750px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Tue</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[967px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Wed</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[1184px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Thu</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[1401px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Fri</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[1618px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Sat</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[1832px] not-italic text-[18px] text-black text-nowrap text-right top-[482px] translate-x-[-100%] whitespace-pre">Sun</p>

      {/* Calendar grid */}
      {weeks.map((week, weekIndex) => (
        week.map((dayInfo, dayIndex) => {
          const { day, date, isCurrentMonth } = dayInfo;
          const isSelected = isSameDay(date, selectedDate);
          const isWeekendDay = isWeekend(date);
          const dayEvents = getEventsForDate(date);
          const moreCount = getMoreEventsCount(date);
          
          const leftPos = 325 + (dayIndex * 218);
          const topPos = 511 + (weekIndex * 100);
          
          return (
            <button
              key={`${weekIndex}-${dayIndex}`}
              onClick={() => onDateSelect(date)}
              className={`absolute h-[99px] w-[217px] group cursor-pointer hover:opacity-90 transition-opacity`}
              style={{ left: `${leftPos}px`, top: `${topPos}px` }}
            >
              <div className={`absolute inset-0 ${
                isSelected ? 'bg-[#0052cc]' : 
                isWeekendDay || !isCurrentMonth ? 'bg-[#e2e2e2]' : 
                'bg-white'
              }`} />
              <p className={`absolute font-['Inter:Bold',sans-serif] font-bold inset-[10.1%_4.15%_67.68%_75.11%] leading-[normal] not-italic text-[18px] text-nowrap text-right whitespace-pre ${
                isSelected ? 'text-[#f5f5f7]' : 
                !isCurrentMonth ? 'text-[dimgrey]' : 
                'text-[dimgrey]'
              }`}>
                {day} {date.toLocaleDateString('en-US', { month: 'short' }).slice(0, -1)}
              </p>
              
              {/* Event indicators */}
              {dayEvents.map((event, idx) => (
                <p
                  key={event.id}
                  className={`absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic text-[14px] text-nowrap whitespace-pre overflow-hidden text-ellipsis ${
                    isSelected ? 'text-white left-[12px]' : 'text-[dimgrey] left-[12px]'
                  }`}
                  style={{ top: `${38 + idx * 18}px`, maxWidth: '190px' }}
                >
                  {event.title.length > 16 ? event.title.substring(0, 13) + '...' : event.title}
                </p>
              ))}
              
              {moreCount > 0 && (
                <p className={`absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[12px] not-italic text-[14px] text-nowrap whitespace-pre ${
                  isSelected ? 'text-white' : 'text-[dimgrey]'
                }`} style={{ top: `${38 + dayEvents.length * 18}px` }}>
                  {moreCount} more...
                </p>
              )}
            </button>
          );
        })
      ))}
    </>
  );
}
