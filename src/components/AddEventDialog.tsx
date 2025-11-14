import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from './ui/sheet';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { TimePicker, OccupiedTimeSlot } from './TimePicker';
import { CalendarEvent, Participant } from '../types/calendar';
import { X } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import File31 from '../imports/File31';
import File21 from '../imports/File21';
import File51 from '../imports/File51';

interface AddEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (event: Omit<CalendarEvent, 'id'>) => void;
  selectedDate: Date;
  eventType?: 'event' | 'work' | 'break';
  initialStartTime?: string;
  initialEndTime?: string;
  existingEvents?: CalendarEvent[];
}

export function AddEventDialog({ isOpen, onClose, onAdd, selectedDate, eventType: initialEventType = 'event', initialStartTime, initialEndTime, existingEvents = [] }: AddEventDialogProps) {
  const [selectedEventType, setSelectedEventType] = useState<'event' | 'work' | 'break'>(initialEventType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantSearchQuery, setParticipantSearchQuery] = useState('');

  // Predefined list of available participants
  const availableParticipants: Participant[] = [
    { name: 'Alin Buda', color: '#0052cc' },
    { name: 'Sarah Johnson', color: '#00871E' },
    { name: 'James Green', color: '#9747FF' },
    { name: 'Emma Wilson', color: '#FF7979' },
    { name: 'Michael Chen', color: '#0085ff' },
    { name: 'Lisa Martinez', color: '#FFD02F' },
    { name: 'Amelia Grey', color: '#00C22B' },
    { name: 'Robert Davis', color: '#FF6B35' },
    { name: 'Mike Davis', color: '#5BB0FF' },
  ];

  // Update times and event type when dialog opens
  useEffect(() => {
    if (isOpen) {
      setSelectedEventType(initialEventType);
      if (initialStartTime) {
        setStartTime(initialStartTime);
      }
      if (initialEndTime) {
        setEndTime(initialEndTime);
      }
    }
  }, [isOpen, initialEventType, initialStartTime, initialEndTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate end time is after start time
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    const durationMins = (endHour * 60 + endMin) - (startHour * 60 + startMin);
    
    if (durationMins <= 0) {
      alert('End time must be after start time');
      return;
    }
    
    // Validate no overlaps with existing events
    const newStartMinutes = startHour * 60 + startMin;
    const newEndMinutes = endHour * 60 + endMin;
    
    for (const event of existingEvents) {
      const [eventStartH, eventStartM] = event.startTime.split(':').map(Number);
      const [eventEndH, eventEndM] = event.endTime.split(':').map(Number);
      const eventStartMinutes = eventStartH * 60 + eventStartM;
      const eventEndMinutes = eventEndH * 60 + eventEndM;
      
      // Check if [newStart, newEnd) overlaps with [eventStart, eventEnd)
      if (newStartMinutes < eventEndMinutes && newEndMinutes > eventStartMinutes) {
        alert(`This time slot overlaps with an existing ${event.type} "${event.title}" (${event.startTime} - ${event.endTime}). Please choose a different time.`);
        return;
      }
    }
    
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    
    // Calculate duration
    const hours = Math.floor(durationMins / 60);
    const mins = durationMins % 60;
    let duration = '';
    if (hours > 0) duration += `${hours}hr `;
    if (mins > 0) duration += `${mins}min`;
    
    // Use "Break" as title for break events
    const eventTitle = selectedEventType === 'break' ? 'Break' : title;
    
    onAdd({
      title: eventTitle,
      description: description.trim() || undefined,
      startTime,
      endTime,
      organizer: 'Alin Buda',
      location: selectedEventType === 'break' ? 'N/A' : location,
      status: selectedEventType === 'event' ? 'pending' : 'accepted',
      date: dateStr,
      duration: duration.trim(),
      type: selectedEventType,
      participants: participants.length > 0 ? participants : undefined
    });
    
    // Reset form
    setSelectedEventType('event');
    setTitle('');
    setDescription('');
    setStartTime('09:00');
    setEndTime('10:00');
    setLocation('');
    setParticipants([]);
    setParticipantSearchQuery('');
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatDateBreak = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const getCurrentTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Calculate occupied time slots from existing events
  const occupiedSlots: OccupiedTimeSlot[] = existingEvents.map(event => ({
    startTime: event.startTime,
    endTime: event.endTime
  }));

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[580px] sm:max-w-[580px] flex flex-col px-[40px]">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="font-['Inter:Medium',sans-serif] text-[24px] text-black">
            {selectedEventType === 'work' ? 'Mark as Work' : selectedEventType === 'break' ? 'Add Break' : 'Add New Meeting'}
          </SheetTitle>
          {selectedEventType === 'break' ? (
            <>
              <SheetDescription className="sr-only">
                Add a break for {formatDateBreak(selectedDate)} at {getCurrentTime()}
              </SheetDescription>
              <div className="flex justify-between items-center mt-2">
                <span className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989]">
                  {formatDateBreak(selectedDate)}
                </span>
                <span className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989]">
                  {getCurrentTime()}
                </span>
              </div>
            </>
          ) : (
            <SheetDescription className="font-['Inter:Regular',sans-serif] text-[14px] text-[#898989] mt-2">
              {selectedEventType === 'work' ? 'Mark this time slot as work for' : 'Create a new meeting for'} {formatDate(selectedDate)}
            </SheetDescription>
          )}
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto">
          <form id="add-event-form" onSubmit={handleSubmit} className="space-y-6 py-6">
            {/* Event Type Selector */}
            <div>
              <Label className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
                Event Type
              </Label>
              <RadioGroup 
                value={selectedEventType} 
                onValueChange={(value) => setSelectedEventType(value as 'event' | 'work' | 'break')}
                className="mt-2 space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="event" id="type-meeting" />
                  <Label htmlFor="type-meeting" className="font-['Inter:Regular',sans-serif] text-[14px] text-black cursor-pointer">
                    Meeting
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="work" id="type-work" />
                  <Label htmlFor="type-work" className="font-['Inter:Regular',sans-serif] text-[14px] text-black cursor-pointer">
                    Work
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="break" id="type-break" />
                  <Label htmlFor="type-break" className="font-['Inter:Regular',sans-serif] text-[14px] text-black cursor-pointer">
                    Break
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Title - Hidden for Break events */}
            {selectedEventType !== 'break' && (
              <div>
                <Label htmlFor="title" className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
                  {selectedEventType === 'event' ? 'Meeting Title' : 'Title'}
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder={selectedEventType === 'event' ? 'Enter meeting title' : 'Enter title'}
                  className="mt-2"
                />
              </div>
            )}

            {/* Description - Hidden for Break events */}
            {selectedEventType !== 'break' && (
              <div>
                <Label htmlFor="description" className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
                  Description (optional)
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter event description"
                  rows={4}
                  className="mt-2"
                />
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <TimePicker
                id="startTime"
                label="Start Time"
                value={startTime}
                onChange={setStartTime}
                minTime="00:00"
                maxTime="23:59"
                occupiedSlots={occupiedSlots}
              />
              <TimePicker
                id="endTime"
                label="End Time"
                value={endTime}
                onChange={setEndTime}
                minTime={startTime}
                maxTime="23:59"
                occupiedSlots={occupiedSlots}
                isEndTime={true}
                startTimeValue={startTime}
              />
            </div>
            
            {/* Info message about occupied slots */}
            {occupiedSlots.length > 0 && (
              <div className="-mt-2 text-[12px] font-['Inter:Regular',sans-serif] text-[#898989]">
                ⓘ Occupied time slots are disabled and cannot be selected
              </div>
            )}
            
            {/* Duration Display */}
            {startTime && endTime && (() => {
              const [startHour, startMin] = startTime.split(':').map(Number);
              const [endHour, endMin] = endTime.split(':').map(Number);
              const durationMins = (endHour * 60 + endMin) - (startHour * 60 + startMin);
              const hours = Math.floor(durationMins / 60);
              const mins = durationMins % 60;
              
              if (durationMins > 0) {
                return (
                  <div className="-mt-2 text-[12px] font-['Inter:Regular',sans-serif] text-[#898989]">
                    Duration: {hours > 0 && `${hours}hr `}{mins > 0 && `${mins}min`}
                  </div>
                );
              }
              return null;
            })()}
            
            {/* Location - Hidden for Break events */}
            {selectedEventType !== 'break' && (
              <div>
                <Label htmlFor="location" className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
                  Location
                </Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  placeholder="Enter location"
                  className="mt-2"
                />
              </div>
            )}

            {/* Participants - Hidden for Break and Work events */}
            {selectedEventType === 'event' && (
              <div>
                <Label className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
                  Participants (optional)
                </Label>
                
                {/* Search and Add */}
                <div className="flex gap-2 mt-2">
                  <Input
                    value={participantSearchQuery}
                    onChange={(e) => setParticipantSearchQuery(e.target.value)}
                    placeholder="Search participants..."
                    className="flex-1"
                    list="participants-list"
                  />
                  <datalist id="participants-list">
                    {availableParticipants
                      .filter(p => !participants.find(participant => participant.name === p.name))
                      .map(p => (
                        <option key={p.name} value={p.name} />
                      ))
                    }
                  </datalist>
                  <Button
                    type="button"
                    onClick={() => {
                      const participant = availableParticipants.find(
                        p => p.name.toLowerCase() === participantSearchQuery.toLowerCase()
                      );
                      if (participant && !participants.find(p => p.name === participant.name)) {
                        setParticipants([...participants, participant]);
                        setParticipantSearchQuery('');
                      } else if (participantSearchQuery.trim() && !participants.find(p => p.name === participantSearchQuery.trim())) {
                        // Add custom participant with random color
                        const colors = ['#0052cc', '#00871E', '#9747FF', '#FF7979', '#0085ff', '#FFD02F', '#00C22B', '#FF6B35', '#5BB0FF'];
                        const randomColor = colors[Math.floor(Math.random() * colors.length)];
                        setParticipants([...participants, { name: participantSearchQuery.trim(), color: randomColor }]);
                        setParticipantSearchQuery('');
                      }
                    }}
                    disabled={!participantSearchQuery.trim()}
                    className="bg-[#0052cc] hover:bg-[#0041a8] text-white"
                  >
                    Add
                  </Button>
                </div>

                {/* Participants List */}
                {participants.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {participants.map((participant, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border border-[#BFBFBF] rounded-[4px] bg-white"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="flex items-center justify-center rounded-full w-8 h-8"
                            style={{ backgroundColor: participant.color }}
                          >
                            <span className="font-['Inter:Medium',sans-serif] text-white text-[12px]">
                              {participant.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          </div>
                          <span className="font-['Inter:Regular',sans-serif] text-[14px] text-black">
                            {participant.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setParticipants(participants.filter((_, i) => i !== index))}
                          className="text-[#898989] hover:text-[#FF0000] transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Illustration */}
          <div className="mt-8 flex justify-center pb-6">
            <div className={`h-auto opacity-50 ${
              selectedEventType === 'break' ? 'w-[220px]' : 
              selectedEventType === 'event' ? 'w-[310px]' : 
              'w-[260px]'
            }`}>
              {selectedEventType === 'break' ? <File21 /> : 
               selectedEventType === 'event' ? <File51 /> : 
               <File31 />}
            </div>
          </div>
        </div>

        <SheetFooter className="border-t pt-4 flex-row gap-2 px-0 mt-auto">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button 
            type="submit" 
            form="add-event-form"
            className="flex-1 bg-[#0052cc] hover:bg-[#0041a8] text-white"
          >
            {selectedEventType === 'work' ? 'Mark as Work' : selectedEventType === 'break' ? 'Add Break' : 'Add Meeting'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}