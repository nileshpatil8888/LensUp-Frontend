import apiClient from '@/lib/api-client';
import { ReelResponse, CommentRequest, Comment, CreateReelRequest } from "@/types/reel.types";

class ReelService {
  private readonly BASE_PATH = "/api/v1/reels";

  /**
   * Get reels feed (optionally with per-user like/save status)
   */
  async getReelsFeed(): Promise<ReelResponse[]> {
    const response = await apiClient.get(this.BASE_PATH);
    // Handle paginated response (Spring Boot may wrap in { content: [...] })
    const data = response.data;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.content)) return data.content;
    return [];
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
