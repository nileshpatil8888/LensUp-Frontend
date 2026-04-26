import apiClient from '@/lib/api-client';
import { ReelResponse, CommentRequest, Comment, CreateReelRequest } from "@/types/reel.types";

interface PaginatedReelResponse {
  content: ReelResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

class ReelService {
  private readonly BASE_PATH = "/api/v1/reels";

  /**
   * Get paginated reels feed with per-user like/save status when authenticated.
   */
  async getReelsFeed(page: number = 0, size: number = 10): Promise<ReelResponse[]> {
    const response = await apiClient.get<PaginatedReelResponse | ReelResponse[]>(
      this.BASE_PATH,
      { params: { page, size } }
    );
    const data = response.data;
    // Handle both paginated and legacy array responses
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as PaginatedReelResponse).content)) {
      return (data as PaginatedReelResponse).content;
    }
    return [];
  }

  /**
   * Get a single page of reels (returns full paginated envelope).
   */
  async getReelsFeedPage(page: number = 0, size: number = 10): Promise<PaginatedReelResponse> {
    const response = await apiClient.get<PaginatedReelResponse>(
      this.BASE_PATH,
      { params: { page, size } }
    );
    const data = response.data;
    if (Array.isArray(data)) {
      return { content: data, page: 0, size: data.length, totalElements: data.length, totalPages: 1, first: true, last: true };
    }
    return data;
  }

  /**
   * Create a new reel (Photographer only)
   */
  async createReel(request: CreateReelRequest): Promise<ReelResponse> {
    const response = await apiClient.post<ReelResponse>(this.BASE_PATH, request);
    return response.data;
  }

  /**
   * Get reels by photographer
   */
  async getPhotographerReels(photographerId: string): Promise<ReelResponse[]> {
    const response = await apiClient.get<ReelResponse[]>(`${this.BASE_PATH}/photographer/${photographerId}`);
    return response.data;
  }

  /**
   * Like a reel
   */
  async likeReel(reelId: string): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${reelId}/like`);
  }

  /**
   * Unlike a reel
   */
  async unlikeReel(reelId: string): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${reelId}/like`);
  }

  /**
   * Add a comment to a reel
   */
  async addComment(reelId: string, request: CommentRequest): Promise<Comment> {
    const response = await apiClient.post<Comment>(
      `${this.BASE_PATH}/${reelId}/comments`,
      request
    );
    return response.data;
  }

  /**
   * Get comments for a reel
   */
  async getComments(reelId: string): Promise<Comment[]> {
    const response = await apiClient.get<Comment[]>(
      `${this.BASE_PATH}/${reelId}/comments`
    );
    return response.data;
  }

  /**
   * Delete a comment (owner only)
   */
  async deleteComment(reelId: string, commentId: string): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${reelId}/comments/${commentId}`);
  }

  /**
   * Save a reel
   */
  async saveReel(reelId: string): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${reelId}/save`);
  }

  /**
   * Unsave a reel
   */
  async unsaveReel(reelId: string): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${reelId}/save`);
  }

  /**
   * Share a reel
   */
  async shareReel(reelId: string): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${reelId}/share`);
  }

  /**
   * Increment view count
   */
  async viewReel(reelId: string): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${reelId}/view`);
  }
}

const reelService = new ReelService();
export default reelService;
