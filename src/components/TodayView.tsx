import { useState } from 'react';
import { CalendarEvent } from '../types/calendar';
import { calculateFreeTime, calculateTotalFreeTime, calculateTotalBusyTime, calculateTotalBreakTime, calculateOvertime, timeToMinutes, isEventOvertime } from '../utils/timeUtils';
import { ViewEventDialog } from './ViewEventDialog';
import { ParticipantAvatars } from './ParticipantAvatars';
import svgPaths from '../imports/svg-anghsjlbg6';
import File31 from '../imports/File31';

interface TodayViewProps {
  selectedDate: Date;
  events: CalendarEvent[];
  onStatusChange: (eventId: string, status: CalendarEvent['status']) => void;
  onUpdate: (eventId: string) => void;
  onDelete: (eventId: string) => void;
  onAddEvent: (eventType?: 'event' | 'work' | 'break', startTime?: string, endTime?: string) => void;
}

export function TodayView({ selectedDate, events, onStatusChange, onUpdate, onDelete, onAddEvent }: TodayViewProps) {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsViewDialogOpen(true);
  };

  const getStatusColor = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'pending': return '#FFD02F';
      case 'accepted': return '#00871E';
      case 'declined': return '#FF7979';
      case 'maybe': return '#9747FF';
    }
  };

  const getStatusLabel = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'accepted': return 'Accepted';
      case 'declined': return 'Declined';
      case 'maybe': return 'Maybe';
    }
  };

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => 
    timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  // Calculate free time slots
  const freeSlots = calculateFreeTime(sortedEvents);
  const totalFreeTime = calculateTotalFreeTime(sortedEvents);
  const totalBusyTime = calculateTotalBusyTime(sortedEvents);
  const totalBreakTime = calculateTotalBreakTime(sortedEvents);
  const overtime = calculateOvertime(sortedEvents);

  // Interleave events with free time slots
  const scheduleItems: Array<{ type: 'event'; event: CalendarEvent } | { type: 'free'; slot: typeof freeSlots[0] }> = [];
  
  let freeSlotIndex = 0;
  sortedEvents.forEach((event, eventIndex) => {
    // Check if there's a free slot before this event
    if (freeSlotIndex < freeSlots.length) {
      const freeSlot = freeSlots[freeSlotIndex];
      const eventStartMinutes = timeToMinutes(event.startTime);
      const freeEndMinutes = timeToMinutes(freeSlot.endTime);
      
      // If the free slot ends at or before this event starts, add it
      if (freeEndMinutes <= eventStartMinutes) {
        scheduleItems.push({ type: 'free', slot: freeSlot });
        freeSlotIndex++;
      }
    }
    
    scheduleItems.push({ type: 'event', event });
  });

  // Add any remaining free slots at the end
  while (freeSlotIndex < freeSlots.length) {
    scheduleItems.push({ type: 'free', slot: freeSlots[freeSlotIndex] });
    freeSlotIndex++;
  }

  return (
    <div className="px-[325px] pt-[60px] pb-[150px]">
      {/* Day Summary */}
      <div className="mb-8 flex gap-8 items-center">
        <div className="flex items-center gap-3">
          <div className="size-[12px] bg-[#00c22b] rounded-full" />
          <p className="font-['Inter:Regular',sans-serif] text-[18px] text-[#898989]">
            Available: <span className="font-['Inter:Bold',sans-serif] text-black">{totalFreeTime.duration}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="size-[12px] bg-[#0052cc] rounded-full" />
          <p className="font-['Inter:Regular',sans-serif] text-[18px] text-[#898989]">
            Busy Time: <span className="font-['Inter:Bold',sans-serif] text-black">{totalBusyTime.duration}</span>
          </p>
        </div>
        {totalBreakTime.durationMinutes > 0 && (
          <div className="flex items-center gap-3">
            <div className="size-[12px] bg-[#FFA500] rounded-full" />
            <p className="font-['Inter:Regular',sans-serif] text-[18px] text-[#898989]">
              Break: <span className="font-['Inter:Bold',sans-serif] text-black">{totalBreakTime.duration}</span>
            </p>
          </div>
        )}
      </div>

      {/* Event List Table */}
      <div className="bg-white rounded-lg overflow-hidden">
        {/* Table Header */}
        <div className="flex items-center border-b border-[#e0e0e0] px-5 py-4 bg-[#fafafa]">
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[150px]">Time</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[300px]">Event name</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[150px]">Participants</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[150px]">Organiser</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[200px]">Location</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[150px]">Status</p>
          <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] flex-1">Action</p>
        </div>

        {/* Schedule Items (Events + Free Time) */}
        {scheduleItems.map((item, index) => {
          if (item.type === 'free') {
            return (
              <div
                key={`free-${index}`}
                className="flex items-start px-5 pt-[30px] pb-4 bg-[#f0f9f4] border-l-4 border-[#00c22b]"
              >
                {/* Duration only - matches Time column width */}
                <div className="flex items-center gap-1 w-[150px]">
                  <p className="font-['Inter:Bold',sans-serif] font-bold text-[#00c22b] text-[14px]">
                    {item.slot.duration}
                  </p>
                  <div className="flex items-center justify-center">
                    <div className="flex-none h-px rotate-90 w-[17px]">
                      <svg className="block w-[23px] h-[6px]" fill="none" viewBox="0 0 23 6">
                        <path d={svgPaths.p1c974080} fill="#00C22B" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Spacer for Event name column */}
                <div className="w-[300px]" />
                
                {/* Spacer for Participants column */}
                <div className="w-[150px]" />
                
                {/* Spacer for Organiser column */}
                <div className="w-[150px]" />
                
                {/* Spacer for Location column */}
                <div className="w-[200px]" />
                
                {/* Spacer for Status column */}
                <div className="w-[150px]" />

                {/* Action Buttons - link style */}
                <div className="flex items-center gap-4 flex-1">
                  <button
                    onClick={() => onAddEvent('event', item.slot.startTime, item.slot.endTime)}
                    className="font-['Inter:Regular',sans-serif] text-[14px] text-[#0052cc] hover:underline"
                  >
                    +Meeting
                  </button>
                  <button
                    onClick={() => onAddEvent('work', item.slot.startTime, item.slot.endTime)}
                    className="font-['Inter:Regular',sans-serif] text-[14px] text-[#0052cc] hover:underline"
                  >
                    +Work
                  </button>
                  <button
                    onClick={() => onAddEvent('break', item.slot.startTime, item.slot.endTime)}
                    className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989] hover:underline"
                  >
                    +Break
                  </button>
                </div>
              </div>
            );
          }

          // Event row
          const event = item.event;
          const isWorkSlot = event.type === 'work';
          const isBreak = event.type === 'break';
          const isOvertime = isEventOvertime(event);
          
          let bgColor = 'bg-white';
          let hoverColor = 'hover:bg-[#fafafa]';
          let borderColor = 'border-[#0052cc]';
          let durationColor = '#0052cc';
          
          if (isOvertime) {
            // Overtime events get light blue background
            bgColor = 'bg-[#e6f2ff]';
            hoverColor = 'hover:bg-[#cce5ff]';
            borderColor = 'border-[#66b3ff]';
            durationColor = '#66b3ff';
          } else if (isWorkSlot) {
            bgColor = 'bg-[#ffe8f0]';
            hoverColor = 'hover:bg-[#ffd8e8]';
            borderColor = 'border-[#ff7aa2]';
          } else if (isBreak) {
            bgColor = 'bg-[#f5f5f5]';
            hoverColor = 'hover:bg-[#e8e8e8]';
            borderColor = 'border-[#898989]';
          }
          
          return (
            <div
              key={event.id}
              className={`flex items-start px-5 pt-[30px] pb-4 relative ${bgColor} ${hoverColor} transition-colors border-l-4 ${borderColor}`}
            >
              {/* Time */}
              <div className="w-[150px] relative">
                <p className="font-['Inter:Bold',sans-serif] font-bold text-black text-[18px]">
                  {event.startTime} - {event.endTime}
                </p>
                {/* Duration indicator */}
                <div className="flex items-center gap-1 mt-1">
                  <p className="font-['Inter:Bold',sans-serif] font-bold text-[14px]" style={{ color: durationColor }}>
                    {isOvertime ? '+' : ''}{event.duration}
                  </p>
                  <div className="flex items-center justify-center">
                    <div className="flex-none h-px rotate-90 w-[17px]">
                      <svg className="block w-[23px] h-[6px]" fill="none" viewBox="0 0 23 6">
                        <path d={svgPaths.p1c974080} fill={durationColor} />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Name with Description */}
              <div className="w-[300px]">
                <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                  {event.title}
                </p>
                {event.description && (
                  <p 
                    onClick={() => handleEventClick(event)}
                    className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989] mt-1 cursor-pointer hover:text-[#0052cc] transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                    title="Click to view full description"
                  >
                    {event.description}
                  </p>
                )}
              </div>

              {/* Participants */}
              <div className="w-[150px]">
                {event.participants && event.participants.length > 0 && (
                  <ParticipantAvatars participants={event.participants} size={40} />
                )}
              </div>

              {/* Organiser */}
              <p
                className="font-['Inter:Regular',sans-serif] font-normal text-[18px] w-[150px]"
                style={{ color: event.organizerColor || '#000000' }}
              >
                {event.organizer}
              </p>

              {/* Location */}
              <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px] w-[200px]">
                {event.location}
              </p>

              {/* Status */}
              <div className="flex items-center gap-2 w-[150px]">
                <div className="size-[18px]">
                  <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                    <circle cx="9" cy="9" fill={getStatusColor(event.status)} r="9" />
                  </svg>
                </div>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                  {getStatusLabel(event.status)}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-6 flex-1">
                {/* Work slots always show Update to make available */}
                {isWorkSlot && (
                  <>
                    <button
                      onClick={() => onUpdate(event.id)}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#5BB0FF" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Update</p>
                    </button>
                    <button
                      onClick={() => onDelete(event.id)}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#FF0000" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Delete</p>
                    </button>
                  </>
                )}

                {/* Regular events with pending status */}
                {!isWorkSlot && event.status === 'pending' && (
                  <>
                    <button
                      onClick={() => onStatusChange(event.id, 'accepted')}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#00871E" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Accept</p>
                    </button>
                    <button
                      onClick={() => onStatusChange(event.id, 'declined')}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#FF7979" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Decline</p>
                    </button>
                    <button
                      onClick={() => onStatusChange(event.id, 'maybe')}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#9747FF" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Maybe</p>
                    </button>
                  </>
                )}

                {/* Regular events with non-pending status */}
                {!isWorkSlot && event.status !== 'pending' && (
                  <>
                    <button
                      onClick={() => onUpdate(event.id)}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#5BB0FF" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Update</p>
                    </button>
                    <button
                      onClick={() => onDelete(event.id)}
                      className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                    >
                      <div className="size-[18px]">
                        <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                          <circle cx="9" cy="9" fill="#FF0000" r="9" />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">Delete</p>
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {/* Empty state */}
        {sortedEvents.length === 0 && (
          <div className="px-5 py-12 text-center">
            <p className="font-['Inter:Regular',sans-serif] text-[18px] text-[#898989] mb-2">
              No events scheduled for this day
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-[#00c22b] text-center">
              {totalFreeTime.durationMinutes > 0 
                ? `You have ${totalFreeTime.duration} of available time (09:00 - 18:00)`
                : 'All working hours are occupied'
              }<br />
              Come and change the world.
            </p>
            <div className="mt-[40px] flex justify-center">
              <div className="w-[200px] h-auto opacity-70">
                <File31 />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Work Day Summary - Bottom Left */}
      <div className="mt-[40px] flex gap-6 items-center">
        <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989]">
          Work day: 09:00 - 18:00 ({sortedEvents.length} {sortedEvents.length === 1 ? 'event' : 'events'})
        </p>
        {overtime.durationMinutes > 0 && (
          <p className="font-['Inter:Regular',sans-serif] text-[14px] text-[#ff7979]">
            Overtime: {overtime.duration}
          </p>
        )}
      </div>

      {/* View Event Dialog */}
      <ViewEventDialog
        isOpen={isViewDialogOpen}
        onClose={() => {
          setIsViewDialogOpen(false);
          setSelectedEvent(null);
        }}
        event={selectedEvent}
        onUpdate={onUpdate}
      />
    </div>
  );
}
