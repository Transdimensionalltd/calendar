import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from './ui/sheet';
import { Button } from './ui/button';
import { CalendarEvent } from '../types/calendar';

interface ViewEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent | null;
  onUpdate?: (eventId: string) => void;
}

export function ViewEventDialog({ isOpen, onClose, event, onUpdate }: ViewEventDialogProps) {
  if (!event) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return '#00871E';
      case 'declined':
        return '#FF7979';
      case 'maybe':
        return '#9747FF';
      default:
        return '#FFD02F';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[580px] sm:max-w-[580px] flex flex-col px-[40px]">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="font-['Inter:Medium',sans-serif] text-[24px] text-black">
            {event.title}
          </SheetTitle>
          <SheetDescription className="sr-only">Event details and information</SheetDescription>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto space-y-6 py-6">
          {/* Date/Time */}
          <div>
            <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Date & Time</h4>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">
              {formatDate(event.date)}
            </p>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">
              {event.startTime} - {event.endTime}
            </p>
          </div>

          {/* Duration */}
          <div>
            <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Duration</h4>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">{event.duration}</p>
          </div>

          {/* Location */}
          <div>
            <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Location</h4>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">{event.location}</p>
          </div>

          {/* Status */}
          <div>
            <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Status</h4>
            <div className="flex items-center gap-2">
              <div className="size-[18px]">
                <svg className="block size-full" fill="none" viewBox="0 0 18 18">
                  <circle cx="9" cy="9" fill={getStatusColor(event.status)} r="9" />
                </svg>
              </div>
              <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">{getStatusLabel(event.status)}</p>
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div>
              <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Description</h4>
              <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black leading-relaxed">
                {event.description}
              </p>
            </div>
          )}

          {/* Organiser */}
          <div>
            <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-2">Organiser</h4>
            <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">{event.organizer}</p>
          </div>

          {/* Participants */}
          {event.participants && event.participants.length > 0 && (
            <div>
              <h4 className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989] mb-3">
                Participants ({event.participants.length})
              </h4>
              <div className="space-y-2">
                {event.participants.map((participant, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div
                      className="flex items-center justify-center rounded-full w-10 h-10"
                      style={{ backgroundColor: participant.color }}
                    >
                      <span className="font-['Inter:Medium',sans-serif] text-white text-[14px]">
                        {getInitials(participant.name)}
                      </span>
                    </div>
                    <p className="font-['Inter:Regular',sans-serif] text-[16px] text-black">
                      {participant.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Update Button */}
        {onUpdate && (
          <SheetFooter className="border-t pt-4 px-0 mt-auto">
            <Button
              onClick={() => {
                onUpdate(event.id);
                onClose();
              }}
              className="w-full bg-[#0052cc] hover:bg-[#003d99] text-white"
            >
              Update Event
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
