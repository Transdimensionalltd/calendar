import { CalendarEvent } from '../types/calendar';
import svgPaths from '../imports/svg-anghsjlbg6';

interface EventItemProps {
  event: CalendarEvent;
  onStatusChange: (eventId: string, status: CalendarEvent['status']) => void;
  onUpdate: (eventId: string) => void;
  onDelete: (eventId: string) => void;
}

export function EventItem({ event, onStatusChange, onUpdate, onDelete }: EventItemProps) {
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

  return (
    <>
      <div className="absolute bg-white h-[30px] left-[324px] w-[1518px]" />
      <p className={`absolute font-['Inter:Bold',sans-serif] font-bold leading-[normal] left-[345px] not-italic text-[18px] text-black text-nowrap whitespace-pre`}>
        {event.startTime} - {event.endTime}
      </p>
      <p className={`absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[512px] not-italic text-[18px] text-black text-nowrap whitespace-pre`}>
        {event.title}
      </p>
      <p className={`absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[851px] not-italic text-[18px] text-nowrap whitespace-pre ${
        event.organizerColor ? `text-[${event.organizerColor}]` : 'text-black'
      }`}>
        {event.organizer}
      </p>
      <p className={`absolute font-['Inter:Regular',sans-serif] font-normal leading-[normal] left-[1110px] not-italic text-[18px] text-black text-nowrap whitespace-pre`}>
        {event.location}
      </p>

      {/* Duration indicator */}
      <div className="absolute h-[17px] left-[406px] w-[52px]">
        <p className="absolute bottom-0 font-['Inter:Bold',sans-serif] font-bold leading-[normal] left-0 not-italic text-[#00c22b] text-[14px] text-nowrap text-right top-0 whitespace-pre">
          {event.duration}
        </p>
        <div className="absolute bottom-0 flex items-center justify-center left-full right-0 top-0">
          <div className="flex-none h-px rotate-[90deg] w-[17px]">
            <div className="relative size-full">
              <div className="absolute inset-[-2.67px_-15.69%]">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 23 6">
                  <path d={svgPaths.p1c974080} fill="var(--stroke-0, #00C22B)" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status indicator */}
      <div className="absolute content-stretch flex gap-[5px] items-center left-[1336px]">
        <div className="relative shrink-0 size-[18px]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
            <circle cx="9" cy="9" fill={getStatusColor(event.status)} r="9" />
          </svg>
        </div>
        <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">
          {getStatusLabel(event.status)}
        </p>
      </div>

      {/* Action buttons */}
      {event.status === 'pending' && (
        <>
          <button
            onClick={() => onStatusChange(event.id, 'accepted')}
            className="absolute content-stretch flex gap-[5px] items-center left-[1494px] hover:opacity-80"
          >
            <div className="relative shrink-0 size-[18px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                <circle cx="9" cy="9" fill="#00871E" r="9" />
              </svg>
            </div>
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">Accept</p>
          </button>
          <button
            onClick={() => onStatusChange(event.id, 'declined')}
            className="absolute content-stretch flex gap-[5px] items-center left-[1618px] hover:opacity-80"
          >
            <div className="relative shrink-0 size-[18px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                <circle cx="9" cy="9" fill="#FF7979" r="9" />
              </svg>
            </div>
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">Decline</p>
          </button>
          <button
            onClick={() => onStatusChange(event.id, 'maybe')}
            className="absolute content-stretch flex gap-[5px] items-center left-[1745px] hover:opacity-80"
          >
            <div className="relative shrink-0 size-[18px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                <circle cx="9" cy="9" fill="#9747FF" r="9" />
              </svg>
            </div>
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">Maybe</p>
          </button>
        </>
      )}

      {event.status !== 'pending' && (
        <>
          <button
            onClick={() => onUpdate(event.id)}
            className="absolute content-stretch flex gap-[5px] items-center left-[1495px] hover:opacity-80"
          >
            <div className="relative shrink-0 size-[18px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                <circle cx="9" cy="9" fill="#5BB0FF" r="9" />
              </svg>
            </div>
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">Update</p>
          </button>
          <button
            onClick={() => onDelete(event.id)}
            className="absolute content-stretch flex gap-[5px] items-center left-[1619px] hover:opacity-80"
          >
            <div className="relative shrink-0 size-[18px]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18 18">
                <circle cx="9" cy="9" fill="#FF0000" r="9" />
              </svg>
            </div>
            <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[18px] text-black text-nowrap whitespace-pre">Delete</p>
          </button>
        </>
      )}
    </>
  );
}
