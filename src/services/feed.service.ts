import apiClient from '@/lib/api-client';
import { FeedResponse, PaginatedFeedResponse, CommentRequest, CommentResponse, CreatePostRequest, EngagementMetrics } from "@/types/feed.types";

class FeedService {
  private readonly BASE_PATH = "/api/v1/feed";

  /**
   * Get paginated feed (server-side pagination, sorted by createdAt DESC).
   * Returns { content, page, size, totalElements, totalPages, last, first }.
   */
  async getFeedPage(page: number = 0, size: number = 20, category?: string, search?: string): Promise<PaginatedFeedResponse> {
    const params: Record<string, string | number> = { page, size };
    if (category) params.category = category;
    if (search) params.search = search;
    const response = await apiClient.get<PaginatedFeedResponse>(this.BASE_PATH, { params });
    return response.data;
  }

  /**
   * Get feed posts (optionally with per-user like status) — legacy full-dump.
   * Kept for backward compatibility with pages that don't use pagination yet.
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
  async likePost(postId: number): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/like`);
  }

  /**
   * Unlike a post
   */
  async unlikePost(postId: number): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${postId}/like`);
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
   * Delete a comment (owner only)
   */
  async deleteComment(postId: number, commentId: number): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${postId}/comments/${commentId}`);
  }

  /**
   * Share a post
   */
  async sharePost(postId: number): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/share`);
  }

  /**
   * Get engagement metrics (likes, comments, shares)
   */
  async getEngagementMetrics(postId: number): Promise<EngagementMetrics> {
    const response = await apiClient.get<EngagementMetrics>(`${this.BASE_PATH}/${postId}/metrics`);
    return response.data;
  }

  /**
   * Get posts by user email (UUID→Long mapping for cross-service user lookup)
   */
  async getUserPostsByEmail(email: string): Promise<FeedResponse[]> {
    const response = await apiClient.get<FeedResponse[]>(`${this.BASE_PATH}/users/by-email`, {
      params: { email }
    });
    return response.data;
  }

  // ─── Bookmarks ───────────────────────────────────────────────────────

  /**
   * Bookmark a post
   */
  async bookmarkPost(postId: number): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/bookmark`);
  }

  /**
   * Remove a bookmark
   */
  async unbookmarkPost(postId: number): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${postId}/bookmark`);
  }

  /**
   * Get all bookmarked posts for a user
   */
  async getBookmarkedPosts(): Promise<FeedResponse[]> {
    const response = await apiClient.get<FeedResponse[]>(`${this.BASE_PATH}/bookmarks`);
    return response.data;
  }

  async reportPost(postId: number, reason: string): Promise<void> {
    await apiClient.post(`${this.BASE_PATH}/${postId}/report`, { reason });
  }

  async deletePost(postId: number): Promise<void> {
    await apiClient.delete(`${this.BASE_PATH}/${postId}`);
  }
}

const feedService = new FeedService();
export default feedService;
