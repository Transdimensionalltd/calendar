import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

export interface OccupiedTimeSlot {
  startTime: string;
  endTime: string;
}

interface TimePickerProps {
  label: string;
  value: string; // Format: "HH:MM"
  onChange: (time: string) => void;
  minTime?: string;
  maxTime?: string;
  id?: string;
  occupiedSlots?: OccupiedTimeSlot[];
  isEndTime?: boolean;
  startTimeValue?: string;
}

export function TimePicker({ label, value, onChange, minTime = "00:00", maxTime = "23:59", id, occupiedSlots = [], isEndTime = false, startTimeValue }: TimePickerProps) {
  // Initialize from value prop
  const [h, m] = value.split(':');
  const [hour, setHour] = useState<string>(h.padStart(2, '0'));
  const [minute, setMinute] = useState<string>(m.padStart(2, '0'));

  // Sync local state with value prop when it changes externally
  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':');
      const paddedHour = h.padStart(2, '0');
      const paddedMinute = m.padStart(2, '0');
      
      // Only update if different to prevent loops
      if (paddedHour !== hour) {
        setHour(paddedHour);
      }
      if (paddedMinute !== minute) {
        setMinute(paddedMinute);
      }
    }
  }, [value]);

  // Update parent when hour or minute changes
  const handleHourChange = (newHour: string) => {
    setHour(newHour);
    onChange(`${newHour}:${minute}`);
  };

  const handleMinuteChange = (newMinute: string) => {
    setMinute(newMinute);
    onChange(`${hour}:${newMinute}`);
  };

  // Generate hours (0-23)
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = String(i).padStart(2, '0');
    return h;
  });

  // Generate minutes in 15-minute increments
  const minutes = Array.from({ length: 60 }, (_, i) => {
    const m = String(i).padStart(2, '0');
    return m;
  });

  // Parse min and max times
  const [minHour, minMinute] = minTime.split(':').map(Number);
  const [maxHour, maxMinute] = maxTime.split(':').map(Number);
  const currentHourNum = parseInt(hour);
  const currentMinuteNum = parseInt(minute);

  // Helper function to check if a time falls within any occupied slot
  const isTimeOccupied = (timeStr: string) => {
    const timeMinutes = timeToMinutes(timeStr);
    
    for (const slot of occupiedSlots) {
      const slotStart = timeToMinutes(slot.startTime);
      const slotEnd = timeToMinutes(slot.endTime);
      
      if (isEndTime && startTimeValue) {
        // For end time, check if the range [startTime, timeStr] overlaps with occupied slot
        const startMinutes = timeToMinutes(startTimeValue);
        // Check if [startMinutes, timeMinutes) overlaps with [slotStart, slotEnd)
        if (startMinutes < slotEnd && timeMinutes > slotStart) {
          return true;
        }
      } else {
        // For start time, check if this exact time falls within an occupied slot
        if (timeMinutes >= slotStart && timeMinutes < slotEnd) {
          return true;
        }
      }
    }
    
    return false;
  };

  // Helper to convert time string to minutes
  const timeToMinutes = (time: string): number => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  // Filter available options based on min/max
  const availableHours = hours.filter(h => {
    const hourNum = parseInt(h);
    return hourNum >= minHour && hourNum <= maxHour;
  });

  const availableMinutes = minutes.filter(m => {
    const minuteNum = parseInt(m);
    if (currentHourNum === minHour) {
      return minuteNum >= minMinute;
    }
    if (currentHourNum === maxHour) {
      return minuteNum <= maxMinute;
    }
    return true;
  });

  return (
    <div>
      <Label htmlFor={id} className="font-['Inter:Medium',sans-serif] text-[14px] text-[#898989]">
        {label}
      </Label>
      <div className="flex gap-2 mt-2">
        <Select value={hour} onValueChange={handleHourChange}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Hour" />
          </SelectTrigger>
          <SelectContent>
            {availableHours.map((h) => {
              // For hours, check if ALL minutes in this hour would be occupied
              // An hour should only be disabled if every possible minute would create an overlap
              const hourNum = parseInt(h);
              let hasAvailableMinute = false;
              
              // Check a few representative minutes to see if any are available
              const testMinutes = isEndTime && startTimeValue ? ['59', '30', '15', '00'] : ['00', '15', '30', '45', '59'];
              
              for (const testMin of testMinutes) {
                const testTime = `${h}:${testMin}`;
                const minuteNum = parseInt(testMin);
                
                // Check if this minute is within valid range
                let isValidMinute = true;
                if (hourNum === minHour && minuteNum < minMinute) isValidMinute = false;
                if (hourNum === maxHour && minuteNum > maxMinute) isValidMinute = false;
                
                if (isValidMinute && !isTimeOccupied(testTime)) {
                  hasAvailableMinute = true;
                  break;
                }
              }
              
              return (
                <SelectItem key={h} value={h} disabled={!hasAvailableMinute}>
                  {h}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        
        <span className="flex items-center text-[18px] font-['Inter:Medium',sans-serif]">:</span>
        
        <Select value={minute} onValueChange={handleMinuteChange}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Min" />
          </SelectTrigger>
          <SelectContent>
            {availableMinutes.map((m) => {
              const testTime = `${hour}:${m}`;
              const occupied = isTimeOccupied(testTime);
              
              return (
                <SelectItem key={m} value={m} disabled={occupied}>
                  {m}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
