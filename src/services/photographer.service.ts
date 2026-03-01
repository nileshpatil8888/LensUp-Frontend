import apiClient from '@/lib/api-client';
import {
  PhotographerCardResponse,
  StatsResponse,
  PaginatedPhotographersResponse,
  PhotographerSearchParams,
} from '@/types/photographer.types';
import { AxiosResponse } from 'axios';

/**
 * Photographer Service - All photographer related API calls
 */
class PhotographerService {
  private readonly PHOTOGRAPHER_BASE_PATH = '/api/photographers';

  /**
   * Search photographers with filters and pagination
   */
  async searchPhotographers(
    params: PhotographerSearchParams = {}
  ): Promise<PaginatedPhotographersResponse> {
    const queryParams = new URLSearchParams();

    if (params.search) queryParams.append('search', params.search);
    if (params.city) queryParams.append('city', params.city);
    if (params.state) queryParams.append('state', params.state);
    if (params.category) queryParams.append('category', params.category);
    if (params.minPrice) queryParams.append('minPrice', params.minPrice.toString());
    if (params.maxPrice) queryParams.append('maxPrice', params.maxPrice.toString());
    if (params.minRating) queryParams.append('minRating', params.minRating.toString());
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size) queryParams.append('size', params.size.toString());

    const response: AxiosResponse<PaginatedPhotographersResponse> = await apiClient.get(
      `${this.PHOTOGRAPHER_BASE_PATH}?${queryParams.toString()}`
    );

    return response.data;
  }

  /**
   * Get photographer by ID
   */
  async getPhotographerById(id: string): Promise<PhotographerCardResponse> {
    const response: AxiosResponse<PhotographerCardResponse> = await apiClient.get(
      `${this.PHOTOGRAPHER_BASE_PATH}/${id}`
    );

    return response.data;
  }

  /**
   * Get platform statistics (for hero section)
   */
  async getStats(): Promise<StatsResponse> {
    const response: AxiosResponse<StatsResponse> = await apiClient.get(
      `${this.PHOTOGRAPHER_BASE_PATH}/stats`
    );

    return response.data;
  }

  /**
   * Get featured photographers (top 6 for home page)
   */
  async getFeaturedPhotographers(): Promise<PhotographerCardResponse[]> {
    console.log('Fetching featured photographers...');
    try {
      const response = await this.searchPhotographers({
        size: 6,
        page: 0,
        // Removed minRating filter to get all photographers
      });

      console.log('Featured photographers response:', response);
      return response.content;
    } catch (error) {
      console.error('Error fetching featured photographers:', error);
      throw error;
    }
  }
}

// Export singleton instance
const photographerService = new PhotographerService();
export default photographerService;
