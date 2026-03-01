import apiClient from '@/lib/api-client';
import { FeedResponse, CommentRequest, CommentResponse, CreatePostRequest, EngagementMetrics } from "@/types/feed.types";

class FeedService {
  private readonly BASE_PATH = "/api/v1/feed";

  /**
   * Get feed posts
   */
  async getFeed(): Promise<FeedResponse[]> {
    const response = await apiClient.get<FeedResponse[]>(this.BASE_PATH);
    return response.data;
  }

  /**
   * Create a new post (Photographer only)
   */
  async createPost(request: CreatePostRequest): Promise<FeedResponse> {
    const response = await apiClient.post<FeedResponse>(this.BASE_PATH, request);
    return response.data;
  }

  /**
   * Get posts by user ID
   */
  async getUserPosts(userId: number): Promise<FeedResponse[]> {
    const response = await apiClient.get<FeedResponse[]>(`${this.BASE_PATH}/users/${userId}`);
    return response.data;
  }

  /**
   * Like a post
   */
  async likePost(postId: number, userId: number): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/like`, null, {
      params: { userId }
    });
  }

  /**
   * Unlike a post
   */
  async unlikePost(postId: number, userId: number): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${postId}/like`, {
      params: { userId }
    });
  }

  /**
   * Add a comment to a post
   */
  async addComment(postId: number, request: CommentRequest): Promise<CommentResponse> {
    const response = await apiClient.post<CommentResponse>(`${this.BASE_PATH}/${postId}/comments`, request);
    return response.data;
  }

  /**
   * Get comments for a post
   */
  async getComments(postId: number): Promise<CommentResponse[]> {
    const response = await apiClient.get<CommentResponse[]>(`${this.BASE_PATH}/${postId}/comments`);
    return response.data;
  }

  /**
   * Share a post
   */
  async sharePost(postId: number, userId: number): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/share`, null, {
      params: { userId }
    });
  }

  /**
   * Get engagement metrics (likes, comments, shares)
   */
  async getEngagementMetrics(postId: number): Promise<EngagementMetrics> {
    const response = await apiClient.get<EngagementMetrics>(`${this.BASE_PATH}/${postId}/metrics`);
    return response.data;
  }
}

const feedService = new FeedService();
export default feedService;
