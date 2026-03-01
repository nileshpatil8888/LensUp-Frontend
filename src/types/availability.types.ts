// Availability types — matching backend DTOs

export enum SlotStatus {
  AVAILABLE = 'AVAILABLE',
  BOOKED = 'BOOKED',
  BLOCKED = 'BLOCKED',
}

export interface TimeSlotResponse {
  id: string;
  date: string;       // ISO date YYYY-MM-DD
  startTime: string;  // HH:mm
  endTime: string;    // HH:mm
  status: SlotStatus;
}

export interface TimeSlotRequest {
  date: string;
  startTime: string;
  endTime: string;
}

export interface SetAvailabilityRequest {
  date: string;
  slots: TimeSlotRequest[];
}

export interface DayAvailabilityResponse {
  date: string;
  available: boolean;
  slots: TimeSlotResponse[];
}
