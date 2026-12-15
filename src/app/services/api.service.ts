import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  HealthResponse,
  CreateUserProfileRequest,
  UpdateUserProfileRequest,
  UserProfileResponse,
  UserGamificationResponse,
  CreateIssueRequest,
  CreateIssueResponse,
  IssueItem,
  IssueDetailResponse,
  TrackEmailRequest,
  LeaderboardResponse,
  AdminIssueListItem,
  AdminIssueDetailResponse,
  ApproveIssueRequest,
  RejectIssueRequest,
  RequestChangesRequest,
  BulkApproveRequest,
  BulkApproveResponse,
  IssueActionResponse,
  AdminStatisticsResponse,
  AuthorityListResponse,
  AuthorityQueryParams,
  AuthorityResponse,
  PagedResult,
  IssueQueryParams,
  LeaderboardQueryParams,
  PaginationParams,
  EditUserIssueRequest,
  UpdateIssueStatusRequest,
  AdminActivityLogEntry,
  ActivityLogQueryParams,
  McpAdminAccessResponse,
  SetMcpAdminAccessRequest,
  SetMcpAdminAccessResponse,
  EnhanceTextRequest,
  EnhanceTextResponse,
  PetitionBodyRequest,
  PetitionBodyResponse,
  CategoryResponse,
  ActivityFeedItem,
  ActivityQueryParams,
  CommentResponse,
  CreateCommentRequest,
  UpdateCommentRequest,
  CommentQueryParams
} from '../types/civica-api.types';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  // ============================================
  // Health Check
  // ============================================
  
  getHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.baseUrl}/health`);
  }

  // ============================================
  // Categories
  // ============================================

  /**
   * Get all issue categories
   * GET /api/categories
   */
  getCategories(): Observable<CategoryResponse[]> {
    return this.http.get<CategoryResponse[]>(`${this.baseUrl}/categories`);
  }

  // ============================================
  // User Profile Endpoints (unified /api/user/profile)
  // ============================================

  /**
   * Get user profile with gamification data
   * GET /api/user/profile
   */
  getUserProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${this.baseUrl}/user/profile`);
  }

  /**
   * Create user profile after OAuth/registration
   * POST /api/user/profile
   */
  createUserProfile(data: CreateUserProfileRequest): Observable<UserProfileResponse> {
    return this.http.post<UserProfileResponse>(`${this.baseUrl}/user/profile`, data);
  }

  /**
   * Update user profile
   * PUT /api/user/profile
   */
  updateUserProfile(data: UpdateUserProfileRequest): Observable<UserProfileResponse> {
    return this.http.put<UserProfileResponse>(`${this.baseUrl}/user/profile`, data);
  }

  /**
   * Soft delete user account
   * DELETE /api/user/account
   */
  deleteUserAccount(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/user/account`);
  }

  /**
   * Get gamification data only
   * GET /api/user/gamification
   */
  getGamification(): Observable<UserGamificationResponse> {
    return this.http.get<UserGamificationResponse>(`${this.baseUrl}/user/gamification`);
  }

  // ============================================
  // Issues Endpoints
  // ============================================

  getIssues(params?: IssueQueryParams): Observable<PagedResult<IssueItem>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof IssueQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PagedResult<IssueItem>>(`${this.baseUrl}/issues`, { params: httpParams });
  }

  getIssueById(id: string): Observable<IssueDetailResponse> {
    return this.http.get<IssueDetailResponse>(`${this.baseUrl}/issues/${id}`);
  }

  createIssue(data: CreateIssueRequest): Observable<CreateIssueResponse> {
    return this.http.post<CreateIssueResponse>(`${this.baseUrl}/issues`, data);
  }

  trackEmailSent(issueId: string, data: TrackEmailRequest): Observable<string> {
    return this.http.post(`${this.baseUrl}/issues/${issueId}/email-sent`, data, { responseType: 'text' });
  }

  /**
   * Enhance issue text using AI
   * POST /api/issues/enhance-text
   * Requires authentication
   */
  enhanceIssueText(data: EnhanceTextRequest): Observable<EnhanceTextResponse> {
    return this.http.post<EnhanceTextResponse>(`${this.baseUrl}/issues/enhance-text`, data);
  }

  /**
   * Generate an AI-composed, ready-to-copy petition body for an issue.
   * POST /api/issues/{id}/petition-body
   * Requires authentication. The AI writes only the argument core; the backend
   * wraps it in the deterministic, legally-compliant scaffold before returning.
   */
  generatePetitionBody(issueId: string, data: PetitionBodyRequest = {}): Observable<PetitionBodyResponse> {
    return this.http.post<PetitionBodyResponse>(`${this.baseUrl}/issues/${issueId}/petition-body`, data);
  }

  // ============================================
  // Authority Endpoints
  // ============================================

  /**
   * Get authorities with optional location filtering
   * @param params Optional query parameters for filtering by city, district, or search
   */
  getAuthorities(params?: AuthorityQueryParams): Observable<AuthorityListResponse[]> {
    let httpParams = new HttpParams();

    if (params?.city) {
      httpParams = httpParams.set('city', params.city);
    }
    if (params?.district) {
      httpParams = httpParams.set('district', params.district);
    }
    if (params?.search) {
      httpParams = httpParams.set('search', params.search);
    }

    return this.http.get<AuthorityListResponse[]>(`${this.baseUrl}/authorities`, { params: httpParams });
  }

  /**
   * Get authority details by ID
   */
  getAuthorityById(id: string): Observable<AuthorityResponse> {
    return this.http.get<AuthorityResponse>(`${this.baseUrl}/authorities/${id}`);
  }

  // ============================================
  // User Issues Endpoint
  // ============================================

  /**
   * Get user's own issues
   * GET /api/user/issues
   */
  getUserIssues(params?: IssueQueryParams): Observable<PagedResult<IssueItem>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof IssueQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PagedResult<IssueItem>>(`${this.baseUrl}/user/issues`, { params: httpParams });
  }

  /**
   * Update issue status (cancel, resolve, or re-open)
   * PUT /api/user/issues/:id/status
   * @param status - see UpdateIssueStatusRequest for the accepted values and the transitions
   *   the backend enforces. Derived from that interface rather than repeated, so the wire
   *   contract and this signature cannot drift apart again.
   * @param resolutionPhotoUrls - optional "after" photos, accepted by the backend only
   *   alongside 'resolved'. Omitted from the body entirely when empty so a plain resolve stays
   *   byte-identical to what this method has always sent.
   */
  updateIssueStatus(
    issueId: string,
    status: UpdateIssueStatusRequest['status'],
    resolutionPhotoUrls?: string[]
  ): Observable<void> {
    const body: UpdateIssueStatusRequest = { status };
    if (resolutionPhotoUrls?.length) {
      body.resolutionPhotoUrls = resolutionPhotoUrls;
    }
    return this.http.put<void>(`${this.baseUrl}/user/issues/${issueId}/status`, body);
  }

  /**
   * Edit user's own issue (for rejected issues or drafts)
   * PUT /api/user/issues/:id
   */
  editUserIssue(issueId: string, data: EditUserIssueRequest): Observable<IssueDetailResponse> {
    return this.http.put<IssueDetailResponse>(`${this.baseUrl}/user/issues/${issueId}`, data);
  }

  // ============================================
  // Leaderboard Endpoint
  // ============================================

  /**
   * Get public leaderboard
   * GET /api/user/leaderboard
   */
  getLeaderboard(params?: LeaderboardQueryParams): Observable<LeaderboardResponse> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof LeaderboardQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<LeaderboardResponse>(`${this.baseUrl}/user/leaderboard`, { params: httpParams });
  }

  // ============================================
  // Admin Endpoints
  // ============================================

  getPendingIssues(params?: PaginationParams): Observable<PagedResult<AdminIssueListItem>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof PaginationParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PagedResult<AdminIssueListItem>>(`${this.baseUrl}/admin/pending-issues`, { params: httpParams });
  }

  getAdminIssueDetail(id: string): Observable<AdminIssueDetailResponse> {
    return this.http.get<AdminIssueDetailResponse>(`${this.baseUrl}/admin/issues/${id}`);
  }

  approveIssue(id: string, data: ApproveIssueRequest): Observable<IssueActionResponse> {
    return this.http.put<IssueActionResponse>(`${this.baseUrl}/admin/issues/${id}/approve`, data);
  }

  rejectIssue(id: string, data: RejectIssueRequest): Observable<IssueActionResponse> {
    return this.http.put<IssueActionResponse>(`${this.baseUrl}/admin/issues/${id}/reject`, data);
  }

  requestChanges(id: string, data: RequestChangesRequest): Observable<IssueActionResponse> {
    return this.http.put<IssueActionResponse>(`${this.baseUrl}/admin/issues/${id}/request-changes`, data);
  }

  bulkApproveIssues(data: BulkApproveRequest): Observable<BulkApproveResponse> {
    return this.http.post<BulkApproveResponse>(`${this.baseUrl}/admin/bulk-approve`, data);
  }

  getAdminStatistics(): Observable<AdminStatisticsResponse> {
    return this.http.get<AdminStatisticsResponse>(`${this.baseUrl}/admin/statistics`);
  }

  // ============================================
  // Admin Activity Log Endpoints
  // ============================================

  /**
   * Get admin actions (audit log)
   * GET /api/admin/actions
   */
  getAdminActions(params?: ActivityLogQueryParams): Observable<PagedResult<AdminActivityLogEntry>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof ActivityLogQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PagedResult<AdminActivityLogEntry>>(`${this.baseUrl}/admin/actions`, { params: httpParams });
  }

  // ============================================
  // MCP Admin Access Endpoints
  // ============================================

  /**
   * Whether the user may use the admin tools on Civiti MCP
   * GET /api/admin/users/{supabaseUserId}/mcp-admin-access
   */
  getMcpAdminAccess(supabaseUserId: string): Observable<McpAdminAccessResponse> {
    return this.http.get<McpAdminAccessResponse>(
      `${this.baseUrl}/admin/users/${encodeURIComponent(supabaseUserId)}/mcp-admin-access`
    );
  }

  /**
   * Switch the user's access to the admin tools on Civiti MCP. On only for
   * yourself; switching off also closes the user's admin connections.
   * PUT /api/admin/users/{supabaseUserId}/mcp-admin-access
   */
  setMcpAdminAccess(supabaseUserId: string, enabled: boolean): Observable<SetMcpAdminAccessResponse> {
    const body: SetMcpAdminAccessRequest = { enabled };
    return this.http.put<SetMcpAdminAccessResponse>(
      `${this.baseUrl}/admin/users/${encodeURIComponent(supabaseUserId)}/mcp-admin-access`,
      body
    );
  }

  // ============================================
  // Activity Feed Endpoints
  // ============================================

  /**
   * Get public activity feed
   * GET /api/activity
   */
  getPublicActivity(params?: ActivityQueryParams): Observable<PagedResult<ActivityFeedItem>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof ActivityQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<PagedResult<ActivityFeedItem>>(`${this.baseUrl}/activity`, { params: httpParams });
  }

  /**
   * Get user's issues activity (requires auth)
   * GET /api/activity/my
   */
  getMyActivity(params?: ActivityQueryParams): Observable<PagedResult<ActivityFeedItem>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof ActivityQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<PagedResult<ActivityFeedItem>>(`${this.baseUrl}/activity/my`, { params: httpParams });
  }

  // ============================================
  // Comments Endpoints
  // ============================================

  /**
   * Get comments for an issue
   * GET /api/issues/{issueId}/comments
   */
  getIssueComments(issueId: string, params?: CommentQueryParams): Observable<PagedResult<CommentResponse>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof CommentQueryParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<PagedResult<CommentResponse>>(
      `${this.baseUrl}/issues/${issueId}/comments`,
      { params: httpParams }
    );
  }

  /**
   * Create a comment or reply
   * POST /api/issues/{issueId}/comments
   */
  createComment(issueId: string, data: CreateCommentRequest): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(
      `${this.baseUrl}/issues/${issueId}/comments`,
      data
    );
  }

  /**
   * Update a comment (author only)
   * PUT /api/comments/{commentId}
   */
  updateComment(commentId: string, data: UpdateCommentRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/comments/${commentId}`, data);
  }

  /**
   * Delete a comment (author or admin)
   * DELETE /api/comments/{commentId}
   */
  deleteComment(commentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/comments/${commentId}`);
  }

  /**
   * Vote a comment as helpful
   * POST /api/comments/{commentId}/vote
   */
  voteCommentHelpful(commentId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/comments/${commentId}/vote`, {});
  }

  /**
   * Remove a helpful vote
   * DELETE /api/comments/{commentId}/vote
   */
  removeCommentVote(commentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/comments/${commentId}/vote`);
  }

  // ============================================
  // Issue Voting Endpoints
  // ============================================

  /**
   * Vote for an issue
   * POST /api/issues/{issueId}/vote
   */
  voteForIssue(issueId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/issues/${issueId}/vote`, {});
  }

  /**
   * Remove vote from an issue
   * DELETE /api/issues/{issueId}/vote
   */
  removeIssueVote(issueId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/issues/${issueId}/vote`);
  }
}