/** Venue Bookings models */

export interface Stage {
  id: string;
  name: string;
  active: boolean;
}

export type BookingState = "requested" | "confirmed" | "played" | "cancelled" | "no_show";

export interface Booking {
  id: string;
  stage_id: string;
  performer_name: string;
  performer_email?: string;
  performer_phone?: string;
  day: string; // YYYY-MM-DD
  start_minute: number;
  end_minute: number;
  notes?: string;
  state: BookingState;
}

/** Events models */

export interface EventCategory {
  id: string;
  name: string;
  description?: string;
  active: boolean;
}

export interface EventSpace {
  id: string;
  name: string;
  active: boolean;
}

export type EventState = "draft" | "announced" | "done" | "cancelled";

export interface VenueEvent {
  id: string;
  name: string;
  category_id: string;
  starts_at: string; // ISO 8601
  ends_at: string;
  notes?: string;
  state: EventState;
  expected_people: number;
  arrived_people: number;
}

export interface ProgrammeItem {
  id: string;
  event_id: string;
  title: string;
  presenter_name: string;
  space_id: string;
  starts_at: string;
  ends_at: string;
  notes?: string;
}

export type AttendeeState = "expected" | "checked_in" | "cancelled";

export interface Attendee {
  id: string;
  event_id: string;
  name: string;
  email?: string;
  phone?: string;
  party_size: number;
  note?: string;
  state: AttendeeState;
}
