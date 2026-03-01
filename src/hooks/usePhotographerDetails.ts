import { useQuery } from '@tanstack/react-query';
import photographerService from '@/services/photographer.service';
import type { PhotographerCardResponse } from '@/types/photographer.types';

/* ════════════════════════════════════════════════════════════════════════════
   usePhotographerDetails — Fetches pricing & rating from Photographer service
   Used by the Profile page to show pricing in the Booking CTA
   ════════════════════════════════════════════════════════════════════════ */

export function usePhotographerDetails(photographerId: string | undefined) {
  return useQuery<PhotographerCardResponse>({
    queryKey: ['photographer-details', photographerId],
    queryFn: () => photographerService.getPhotographerById(photographerId!),
    enabled: !!photographerId,
    staleTime: 5 * 60 * 1000, // 5 min cache — pricing rarely changes
    retry: 1, // Don't retry aggressively — it's supplementary data
  });
}
