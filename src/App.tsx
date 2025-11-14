import { useState } from "react";
import { CalendarEvent, ViewType } from "./types/calendar";
import { MonthView } from "./components/MonthView";
import { TodayView } from "./components/TodayView";
import { AddEventDialog } from "./components/AddEventDialog";
import { EditEventDialog } from "./components/EditEventDialog";
import { mockEvents } from "./data/mockEvents";
import {
  formatMonthYear,
  formatDayDetail,
  formatDate,
} from "./utils/dateUtils";
import svgPaths from "./imports/svg-anghsjlbg6";

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentView, setCurrentView] = useState<ViewType>("today");
  const [events, setEvents] = useState<CalendarEvent[]>(mockEvents);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [eventType, setEventType] = useState<"event" | "work" | "break">(
    "event"
  );
  const [initialTimeSlot, setInitialTimeSlot] = useState<
    { start: string; end: string } | undefined
  >();

  const selectedDateEvents = events.filter(
    (e) => e.date === formatDate(selectedDate)
  );

  const handleStatusChange = (
    eventId: string,
    status: CalendarEvent["status"]
  ) => {
    setEvents(events.map((e) => (e.id === eventId ? { ...e, status } : e)));
  };

  const handleUpdateEvent = (eventId: string) => {
    const event = events.find((e) => e.id === eventId);
    if (event) {
      setEditingEvent(event);
      setIsEditDialogOpen(true);
    }
  };

  const handleSaveUpdatedEvent = (updatedEvent: CalendarEvent) => {
    setEvents(events.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)));
    setIsEditDialogOpen(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(events.filter((e: { id: string; }) => e.id !== eventId));
  };

  const handleAddEvent = (newEvent: Omit<CalendarEvent, "id">) => {
    const id = String(Date.now());
    setEvents([...events, { ...newEvent, id }]);
  };

  const navigateMonth = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    if (direction === "prev") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getStatusColor = (status: CalendarEvent["status"]) => {
    switch (status) {
      case "pending":
        return "#FFD02F";
      case "accepted":
        return "#00871E";
      case "declined":
        return "#FF7979";
      case "maybe":
        return "#9747FF";
    }
  };

  const getStatusLabel = (status: CalendarEvent["status"]) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "accepted":
        return "Accepted";
      case "declined":
        return "Declined";
      case "maybe":
        return "Maybe";
    }
  };

  const getDayOfWeek = (date: Date) => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days[date.getDay()];
  };

  const getFormattedDate = (date: Date) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${getDayOfWeek(date)} ${date.getDate()} ${
      months[date.getMonth()]
    } ${date.getFullYear()}`;
  };

  return (
    <div className="bg-[#f7f2ec] min-h-screen flex flex-col">
      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <div className="px-[325px] pt-[60px]">
          <p className="font-['Inter:Bold',sans-serif] font-bold text-[60px] text-black mb-8">
            Calendar
          </p>

          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-8">
              {currentView === "month" && (
                <>
                  <button
                    onClick={() => navigateMonth("prev")}
                    className="hover:opacity-70 transition-opacity"
                    aria-label="Previous month"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M15 18L9 12L15 6"
                        stroke="black"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <p className="font-['Inter:Bold',sans-serif] font-bold text-[34px] text-black min-w-[250px]">
                    {formatMonthYear(currentDate)}
                  </p>
                  <button
                    onClick={() => navigateMonth("next")}
                    className="hover:opacity-70 transition-opacity"
                    aria-label="Next month"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M9 18L15 12L9 6"
                        stroke="black"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </>
              )}
              {currentView === "today" && (
                <p className="font-['Inter:Bold',sans-serif] font-bold text-[28px] text-black">
                  {getFormattedDate(selectedDate)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setEventType("event");
                  setInitialTimeSlot(undefined);
                  setIsAddDialogOpen(true);
                }}
                className="bg-[#0052cc] px-[15px] py-[10px] rounded-[4px] hover:bg-[#0041a8] transition-colors"
              >
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#f5f5f7] text-[18px]">
                  + Add Event
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* View Content */}
        {currentView === "today" && (
          <TodayView
            selectedDate={selectedDate}
            events={selectedDateEvents}
            onStatusChange={handleStatusChange}
            onUpdate={handleUpdateEvent}
            onDelete={handleDeleteEvent}
            onAddEvent={(type = "event", startTime, endTime) => {
              setEventType(type);
              setInitialTimeSlot(
                startTime && endTime
                  ? { start: startTime, end: endTime }
                  : undefined
              );
              setIsAddDialogOpen(true);
            }}
          />
        )}

        {currentView === "month" && (
          <div className="relative pb-[200px]">
            {/* Month View Content */}
            <div className="px-[325px]">
              <p className="font-['Inter:Bold',sans-serif] font-bold text-[28px] text-black mb-8 mt-12">
                {formatDayDetail(selectedDate)}
              </p>
            </div>

            {/* Month calendar grid */}
            <div className="relative h-[650px]">
              <MonthView
                currentDate={currentDate}
                selectedDate={selectedDate}
                events={events}
                onDateSelect={setSelectedDate}
              />
            </div>

            {/* Event List Section */}
            <div className="px-[325px] mt-12">
              <div className="h-px bg-[#BFBFBF] mb-8" />

              {/* Event List Headers */}
              <div className="flex items-center mb-6">
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[167px]">
                  Time
                </p>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[339px]">
                  Event name
                </p>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[259px]">
                  Organiser
                </p>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[226px]">
                  Location
                </p>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] w-[159px]">
                  Status
                </p>
                <p className="font-['Inter:Regular',sans-serif] font-normal text-[#898989] text-[18px] flex-1">
                  Action
                </p>
              </div>

              {/* Event List Items */}
              {selectedDateEvents.map((event, index) => (
                <div key={event.id} className="relative mb-16">
                  {/* Background stripe */}
                  <div className="absolute inset-0 bg-white h-[30px]" />

                  <div className="relative flex items-start pt-6">
                    {/* Time */}
                    <div className="w-[167px]">
                      <p className="font-['Inter:Bold',sans-serif] font-bold text-[18px] text-black">
                        {event.startTime} - {event.endTime}
                      </p>
                      {/* Duration indicator */}
                      <div className="flex items-center gap-1 mt-2">
                        <p className="font-['Inter:Bold',sans-serif] font-bold text-[#00c22b] text-[14px]">
                          {event.duration}
                        </p>
                        <div className="flex items-center justify-center">
                          <div className="flex-none h-px rotate-90 w-[17px]">
                            <svg
                              className="block w-[23px] h-[6px]"
                              fill="none"
                              viewBox="0 0 23 6"
                            >
                              <path d={svgPaths.p1c974080} fill="#00C22B" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Event name */}
                    <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px] text-black w-[339px]">
                      {event.title}
                    </p>

                    {/* Organizer */}
                    <p
                      className="font-['Inter:Regular',sans-serif] font-normal text-[18px] w-[259px]"
                      style={{ color: event.organizerColor || "#000000" }}
                    >
                      {event.organizer}
                    </p>

                    {/* Location */}
                    <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px] text-black w-[226px]">
                      {event.location}
                    </p>

                    {/* Status */}
                    <div className="flex items-center gap-2 w-[159px]">
                      <div className="size-[18px]">
                        <svg
                          className="block size-full"
                          fill="none"
                          viewBox="0 0 18 18"
                        >
                          <circle
                            cx="9"
                            cy="9"
                            fill={getStatusColor(event.status)}
                            r="9"
                          />
                        </svg>
                      </div>
                      <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                        {getStatusLabel(event.status)}
                      </p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-6 flex-1">
                      {event.status === "pending" && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusChange(event.id, "accepted")
                            }
                            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                          >
                            <div className="size-[18px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                viewBox="0 0 18 18"
                              >
                                <circle cx="9" cy="9" fill="#00871E" r="9" />
                              </svg>
                            </div>
                            <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                              Accept
                            </p>
                          </button>
                          <button
                            onClick={() =>
                              handleStatusChange(event.id, "declined")
                            }
                            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                          >
                            <div className="size-[18px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                viewBox="0 0 18 18"
                              >
                                <circle cx="9" cy="9" fill="#FF7979" r="9" />
                              </svg>
                            </div>
                            <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                              Decline
                            </p>
                          </button>
                          <button
                            onClick={() =>
                              handleStatusChange(event.id, "maybe")
                            }
                            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                          >
                            <div className="size-[18px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                viewBox="0 0 18 18"
                              >
                                <circle cx="9" cy="9" fill="#9747FF" r="9" />
                              </svg>
                            </div>
                            <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                              Maybe
                            </p>
                          </button>
                        </>
                      )}

                      {event.status !== "pending" && (
                        <>
                          <button
                            onClick={() => handleUpdateEvent(event.id)}
                            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                          >
                            <div className="size-[18px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                viewBox="0 0 18 18"
                              >
                                <circle cx="9" cy="9" fill="#5BB0FF" r="9" />
                              </svg>
                            </div>
                            <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                              Update
                            </p>
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="flex items-center gap-2 hover:opacity-80 cursor-pointer"
                          >
                            <div className="size-[18px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                viewBox="0 0 18 18"
                              >
                                <circle cx="9" cy="9" fill="#FF0000" r="9" />
                              </svg>
                            </div>
                            <p className="font-['Inter:Regular',sans-serif] font-normal text-black text-[18px]">
                              Delete
                            </p>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer - Always at bottom */}
      <div className="bg-[#f1f1f5] px-[325px] py-[32px] flex items-center justify-between mt-auto">
        <p className="font-['Inter:Medium',sans-serif] font-medium text-[#898989] text-[12px]">
          System Status | Privacy | Terms & Conditions
        </p>
        <p className="font-['Inter:Medium',sans-serif] font-medium text-[#898989] text-[12px]">
          Copyright © 2023 CompanyOS. All rights reserved.
        </p>
      </div>

      <AddEventDialog
        isOpen={isAddDialogOpen}
        onClose={() => {
          setIsAddDialogOpen(false);
          setEventType("event");
          setInitialTimeSlot(undefined);
        }}
        onAdd={handleAddEvent}
        selectedDate={selectedDate}
        eventType={eventType}
        initialStartTime={initialTimeSlot?.start}
        initialEndTime={initialTimeSlot?.end}
        existingEvents={selectedDateEvents}
      />

      <EditEventDialog
        isOpen={isEditDialogOpen}
        onClose={() => {
          setIsEditDialogOpen(false);
          setEditingEvent(null);
        }}
        onUpdate={handleSaveUpdatedEvent}
        event={editingEvent}
        existingEvents={selectedDateEvents}
      />
    </div>
  );
}
