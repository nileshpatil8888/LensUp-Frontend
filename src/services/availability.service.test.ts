import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import availabilityService from '@/services/availability.service';

vi.mock('@/lib/api-client');

describe('AvailabilityService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAvailability', () => {
    it('should GET availability for a date range', async () => {
      const mockData = [{ date: '2026-04-01', slots: [] }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockData });

      const result = await availabilityService.getAvailability('p1', '2026-04-01', '2026-04-07');
      expect(result).toEqual(mockData);
      expect(apiClient.get).toHaveBeenCalledWith('/api/photographers/p1/availability', {
        params: { from: '2026-04-01', to: '2026-04-07' },
      });
    });
  });

  describe('getDaySlots', () => {
    it('should GET slots for a single day', async () => {
      const mockData = { date: '2026-04-01', slots: [] };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockData });

      const result = await availabilityService.getDaySlots('p1', '2026-04-01');
      expect(result).toEqual(mockData);
      expect(apiClient.get).toHaveBeenCalledWith('/api/photographers/p1/availability/2026-04-01');
    });
  });

  describe('setAvailability', () => {
    it('should POST availability for a date', async () => {
      const request = { date: '2026-04-01', slots: [{ startTime: '09:00', endTime: '10:00' }] };
      vi.mocked(apiClient.post).mockResolvedValue({ data: request.slots });

      const result = await availabilityService.setAvailability('p1', request as any);
      expect(result).toEqual(request.slots);
      expect(apiClient.post).toHaveBeenCalledWith('/api/photographers/p1/availability', request);
    });
  });

  describe('blockSlot', () => {
    it('should PUT block a slot', async () => {
      const mockSlot = { id: 's1', status: 'BLOCKED' };
      vi.mocked(apiClient.put).mockResolvedValue({ data: mockSlot });

      const result = await availabilityService.blockSlot('p1', 's1');
      expect(result).toEqual(mockSlot);
      expect(apiClient.put).toHaveBeenCalledWith('/api/photographers/p1/availability/slots/s1/block');
    });
  });

  describe('unblockSlot', () => {
    it('should PUT unblock a slot', async () => {
      const mockSlot = { id: 's1', status: 'AVAILABLE' };
      vi.mocked(apiClient.put).mockResolvedValue({ data: mockSlot });

      const result = await availabilityService.unblockSlot('p1', 's1');
      expect(result).toEqual(mockSlot);
      expect(apiClient.put).toHaveBeenCalledWith('/api/photographers/p1/availability/slots/s1/unblock');
    });
  });

  describe('bookSlot', () => {
    it('should POST book a slot', async () => {
      const mockSlot = { id: 's1', status: 'BOOKED' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockSlot });

      const result = await availabilityService.bookSlot('p1', 's1');
      expect(result).toEqual(mockSlot);
      expect(apiClient.post).toHaveBeenCalledWith('/api/photographers/p1/availability/slots/s1/book');
    });
  });
});
