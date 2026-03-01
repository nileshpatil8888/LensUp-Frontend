import apiClient from '@/lib/api-client';
import {
  DayAvailabilityResponse,
  SetAvailabilityRequest,
  TimeSlotResponse,
} from '@/types/availability.types';

class AvailabilityService {
  private basePath(photographerId: string) {
    return `/api/photographers/${photographerId}/availability`;
  }

  /** Get availability for a date range (public). */
  async getAvailability(
    photographerId: string,
    from: string,
    to: string
  ): Promise<DayAvailabilityResponse[]> {
    const response = await apiClient.get<DayAvailabilityResponse[]>(
      this.basePath(photographerId),
      { params: { from, to } }
    );
    return response.data;
  }

  /** Get slots for a single day (public). */
  async getDaySlots(
    photographerId: string,
    date: string
  ): Promise<DayAvailabilityResponse> {
    const response = await apiClient.get<DayAvailabilityResponse>(
      `${this.basePath(photographerId)}/${date}`
    );
    return response.data;
  }

  /** Set (replace) availability for a date (photographer only). */
  async setAvailability(
    photographerId: string,
    request: SetAvailabilityRequest
  ): Promise<TimeSlotResponse[]> {
    const response = await apiClient.post<TimeSlotResponse[]>(
      this.basePath(photographerId),
      request
    );
    return response.data;
  }

  /** Block a slot (photographer only). */
  async blockSlot(
    photographerId: string,
    slotId: string
  ): Promise<TimeSlotResponse> {
    const response = await apiClient.put<TimeSlotResponse>(
      `${this.basePath(photographerId)}/slots/${slotId}/block`
    );
    return response.data;
  }

  /** Unblock a slot (photographer only). */
  async unblockSlot(
    photographerId: string,
    slotId: string
  ): Promise<TimeSlotResponse> {
    const response = await apiClient.put<TimeSlotResponse>(
      `${this.basePath(photographerId)}/slots/${slotId}/unblock`
    );
    return response.data;
  }

  /** Book a slot (for booking flow). */
  async bookSlot(
    photographerId: string,
    slotId: string
  ): Promise<TimeSlotResponse> {
    const response = await apiClient.post<TimeSlotResponse>(
      `${this.basePath(photographerId)}/slots/${slotId}/book`
    );
    return response.data;
  }
}

export const availabilityService = new AvailabilityService();
export default availabilityService;
