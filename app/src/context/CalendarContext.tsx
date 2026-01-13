'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  PersonalCalendar,
  createPersonalCalendar,
  getCalendarByToken,
  getCalendarEvents,
  addEventToCalendar,
  removeEventFromCalendar,
  getLocalCalendarToken,
  saveLocalCalendarToken,
} from '@/lib/calendar';
import { Event } from '@/lib/types';

interface CalendarContextType {
  calendar: PersonalCalendar | null;
  calendarEvents: Event[];
  isLoading: boolean;
  isEventInCalendar: (eventId: string) => boolean;
  addEvent: (eventId: string) => Promise<boolean>;
  removeEvent: (eventId: string) => Promise<boolean>;
  createNewCalendar: (name?: string) => Promise<string | null>;
  loadCalendar: (token: string) => Promise<boolean>;
  refreshCalendarEvents: () => Promise<void>;
}

const CalendarContext = createContext<CalendarContextType | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [calendar, setCalendar] = useState<PersonalCalendar | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load calendar on mount
  useEffect(() => {
    async function loadInitialCalendar() {
      const token = getLocalCalendarToken();
      if (token) {
        const cal = await getCalendarByToken(token);
        if (cal) {
          setCalendar(cal);
          const events = await getCalendarEvents(token);
          setCalendarEvents(events);
        }
      }
      setIsLoading(false);
    }
    loadInitialCalendar();
  }, []);

  const isEventInCalendar = useCallback(
    (eventId: string) => {
      return calendarEvents.some((e) => e.id === eventId);
    },
    [calendarEvents]
  );

  const refreshCalendarEvents = useCallback(async () => {
    if (!calendar) return;
    const events = await getCalendarEvents(calendar.token);
    setCalendarEvents(events);
  }, [calendar]);

  const addEvent = useCallback(
    async (eventId: string): Promise<boolean> => {
      if (!calendar) {
        // Create a new calendar if none exists
        const newCalendar = await createPersonalCalendar();
        if (!newCalendar) return false;
        setCalendar(newCalendar);
        saveLocalCalendarToken(newCalendar.token);

        const success = await addEventToCalendar(newCalendar.token, eventId);
        if (success) {
          const events = await getCalendarEvents(newCalendar.token);
          setCalendarEvents(events);
        }
        return success;
      }

      const success = await addEventToCalendar(calendar.token, eventId);
      if (success) {
        await refreshCalendarEvents();
      }
      return success;
    },
    [calendar, refreshCalendarEvents]
  );

  const removeEvent = useCallback(
    async (eventId: string): Promise<boolean> => {
      if (!calendar) return false;

      const success = await removeEventFromCalendar(calendar.token, eventId);
      if (success) {
        setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
      }
      return success;
    },
    [calendar]
  );

  const createNewCalendar = useCallback(async (name?: string): Promise<string | null> => {
    const newCalendar = await createPersonalCalendar(name);
    if (!newCalendar) return null;

    setCalendar(newCalendar);
    setCalendarEvents([]);
    saveLocalCalendarToken(newCalendar.token);
    return newCalendar.token;
  }, []);

  const loadCalendar = useCallback(async (token: string): Promise<boolean> => {
    const cal = await getCalendarByToken(token);
    if (!cal) return false;

    setCalendar(cal);
    saveLocalCalendarToken(token);
    const events = await getCalendarEvents(token);
    setCalendarEvents(events);
    return true;
  }, []);

  return (
    <CalendarContext.Provider
      value={{
        calendar,
        calendarEvents,
        isLoading,
        isEventInCalendar,
        addEvent,
        removeEvent,
        createNewCalendar,
        loadCalendar,
        refreshCalendarEvents,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
}
