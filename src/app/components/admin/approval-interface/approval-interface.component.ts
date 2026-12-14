import { Component, inject, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';

// NG-ZORRO imports
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';

import { ApiService } from '../../../services/api.service';
import { CategoryLabelPipe } from '../../../pipes/category.pipe';
import { TimeAgoPipe } from '../../../pipes/date.pipe';
import { UrgencyLabelPipe, UrgencyTonePipe } from '../../../pipes/urgency.pipe';
import { RoPluralPipe, roCount } from '../../../pipes/plural.pipe';
import {
  AdminIssueListItem,
  AdminStatisticsResponse,
  ApproveIssueRequest,
  RejectIssueRequest,
  RequestChangesRequest,
  BulkApproveRequest
} from '../../../types/civica-api.types';

@Component({
  selector: 'app-approval-interface',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    NzButtonModule,
    NzIconModule,
    NzToolTipModule,
    NzModalModule,
    NzFormModule,
    NzInputModule,
    NzRadioModule,
    NzSpinModule,
    NzPaginationModule,
    NzCheckboxModule,
    CategoryLabelPipe,
    TimeAgoPipe,
    UrgencyLabelPipe,
    UrgencyTonePipe,
    RoPluralPipe
  ],
  templateUrl: './approval-interface.component.html',
  styleUrls: ['./approval-interface.component.scss']
})
export class ApprovalInterfaceComponent implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly message = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  pendingIssues: AdminIssueListItem[] = [];
  adminStats: AdminStatisticsResponse | null = null;
  isLoading = false;
  isProcessing = false;

  // Selection state for bulk actions
  selectedIssueIds = new Set<string>();
  allSelected = false;

  // Single issue approval modal state
  isApprovalModalVisible = false;
  selectedIssue: AdminIssueListItem | null = null;
  approvalForm!: FormGroup;
  /** Mirrors the form's decision so the template can relabel the notes field. */
  decision = '';

  // Bulk approval modal state
  isBulkApprovalModalVisible = false;
  bulkApprovalNotes = '';

  // Queue list paging (presentation only: the whole queue is loaded at once)
  pageIndex = 1;
  readonly pageSize = 10;

  /** Romanian category labels, keyed lowercase so PascalCase and camelCase API values both match. */
  readonly categoryLabels: Record<string, string> = {
    infrastructure: 'Infrastructură',
    environment: 'Mediu',
    transportation: 'Transport',
    publicservices: 'Servicii publice',
    safety: 'Siguranță',
    other: 'Altele'
  };

  constructor() {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadData();
  }

  calculateApprovalRate(): number {
    if (!this.adminStats) return 0;
    return Math.round(this.adminStats.approvalRate);
  }

  private initializeForm(): void {
    this.approvalForm = this.fb.group({
      decision: ['', [Validators.required]],
      notes: ['']
    });

    // Requesting changes sends the notes to the author as the list of changes, so they
    // must say something; for approve/reject the notes stay optional.
    this.approvalForm.get('decision')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(decision => {
        this.decision = decision || '';
        const notes = this.approvalForm.get('notes');
        notes?.setValidators(decision === 'request_changes' ? [Validators.required, Validators.pattern(/\S/)] : []);
        notes?.updateValueAndValidity();
      });
  }

  private loadData(): void {
    this.isLoading = true;

    // Load pending issues
    this.fetchWholeQueue()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.pendingIssues = items;
          this.clampPageIndex();
          console.log('[ADMIN] Loaded pending issues:', this.pendingIssues.length);

          // Reconcile selectedIssueIds with new data - remove stale IDs
          const currentIds = new Set(this.pendingIssues.map(issue => issue.id));
          const staleIds = [...this.selectedIssueIds].filter(id => !currentIds.has(id));
          if (staleIds.length > 0) {
            staleIds.forEach(id => this.selectedIssueIds.delete(id));
            console.log('[ADMIN] Cleared stale selections:', staleIds.length);
          }
          // Update allSelected state
          this.allSelected = this.pendingIssues.length > 0 &&
                             this.selectedIssueIds.size === this.pendingIssues.length;
        },
        error: (error) => {
          console.error('[ADMIN] Failed to load pending issues:', error);
          this.message.error('Nu s-au putut încărca problemele în așteptare');
        }
      });

    // Load admin statistics
    this.apiService.getAdminStatistics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (stats: AdminStatisticsResponse) => {
          this.adminStats = stats;
          console.log('[ADMIN] Loaded admin stats:', this.adminStats);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('[ADMIN] Failed to load admin stats:', error);
          this.message.error('Nu s-au putut încărca statisticile');
          this.isLoading = false;
        }
      });
  }

  /**
   * Loads every pending report, not just the server's first page. The endpoint pages at 20 by
   * default, so a longer queue used to drop whatever sorted last. Ordering by last change puts an
   * edited report at the top: it keeps its original creation date, and sorted by that it would
   * land at the bottom of the queue.
   */
  private fetchWholeQueue(): Observable<AdminIssueListItem[]> {
    const query = { pageSize: 100, sortBy: 'updatedAt', sortDescending: true };

    return this.apiService.getPendingIssues({ ...query, page: 1 }).pipe(
      switchMap(first => {
        if (first.totalPages <= 1) {
          return of(first.items);
        }
        const rest = Array.from({ length: first.totalPages - 1 }, (_, i) =>
          this.apiService.getPendingIssues({ ...query, page: i + 2 }));
        return forkJoin(rest).pipe(
          map(pages => {
            // A decision taken elsewhere between page reads can shift a report across a page
            // boundary, so keep the first copy of each one.
            const byId = new Map<string, AdminIssueListItem>();
            for (const item of [first, ...pages].flatMap(page => page.items)) {
              if (!byId.has(item.id)) {
                byId.set(item.id, item);
              }
            }
            return [...byId.values()];
          })
        );
      })
    );
  }

  refreshData(): void {
    console.log('[ADMIN] Refreshing data...');
    this.loadData();
    this.message.info('Datele au fost reîmprospătate');
  }

  viewIssueDetails(issue: AdminIssueListItem): void {
    console.log('[ADMIN] View issue details:', issue.id);
    this.router.navigate(['/admin/issue', issue.id]);
  }

  openApprovalModal(issue: AdminIssueListItem): void {
    console.log('[ADMIN] Open approval modal for issue:', issue.id);
    this.selectedIssue = issue;
    this.isApprovalModalVisible = true;

    // Reset form
    this.approvalForm.reset({
      decision: '',
      notes: ''
    });
  }

  closeApprovalModal(): void {
    this.isApprovalModalVisible = false;
    this.selectedIssue = null;
    this.approvalForm.reset();
  }

  viewPhoto(photoUrl: string): void {
    console.log('[ADMIN] View photo:', photoUrl);
    // Open photo in new tab/window
    window.open(photoUrl, '_blank', 'noopener,noreferrer');
  }

  submitDecision(): void {
    if (!this.approvalForm.valid || !this.selectedIssue) {
      this.message.warning('Completează toate câmpurile obligatorii');
      return;
    }

    const formValue = this.approvalForm.value;
    const issueId = this.selectedIssue.id;

    console.log('[ADMIN] Submitting approval decision for issue:', issueId);
    this.isProcessing = true;

    if (formValue.decision === 'approve') {
      const approvalData: ApproveIssueRequest = {
        adminNotes: formValue.notes || undefined
      };

      this.apiService.approveIssue(issueId, approvalData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (result) => {
            if (!result.success) {
              this.handleDecisionFailure('Aprobarea a eșuat. Încearcă din nou.', result);
              return;
            }
            console.log('[ADMIN] Issue approved successfully:', result);
            this.message.success('Problema a fost aprobată cu succes');
            this.handleDecisionSuccess('approve');
          },
          error: (error) => this.handleDecisionFailure('Aprobarea a eșuat. Încearcă din nou.', error)
        });
    } else if (formValue.decision === 'reject') {
      const rejectionData: RejectIssueRequest = {
        reason: formValue.notes || 'Nu îndeplinește criteriile de aprobare',
        adminNotes: formValue.notes
      };

      this.apiService.rejectIssue(issueId, rejectionData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (result) => {
            if (!result.success) {
              this.handleDecisionFailure('Respingerea a eșuat. Încearcă din nou.', result);
              return;
            }
            console.log('[ADMIN] Issue rejected successfully:', result);
            this.message.success('Problema a fost respinsă');
            this.handleDecisionSuccess('reject');
          },
          error: (error) => this.handleDecisionFailure('Respingerea a eșuat. Încearcă din nou.', error)
        });
    } else if (formValue.decision === 'request_changes') {
      const changes = (formValue.notes || '').trim();
      const changesData: RequestChangesRequest = {
        requestedChanges: changes,
        adminNotes: changes
      };

      this.apiService.requestChanges(issueId, changesData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (result) => {
            if (!result.success) {
              this.handleDecisionFailure('Solicitarea modificărilor a eșuat. Încearcă din nou.', result);
              return;
            }
            console.log('[ADMIN] Changes requested successfully:', result);
            this.message.success('Modificările au fost solicitate autorului');
            this.handleDecisionSuccess('request_changes');
          },
          error: (error) => this.handleDecisionFailure('Solicitarea modificărilor a eșuat. Încearcă din nou.', error)
        });
    } else {
      this.isProcessing = false;
    }
  }

  /**
   * Keep the list on a page that still exists. The queue shrinks as reports are
   * decided or reloaded; left alone, a moderator on the last page would be shown
   * an empty slice (and no pager, once the queue fits on one page) while reports
   * still wait on earlier pages.
   */
  private clampPageIndex(): void {
    const lastPage = Math.max(1, Math.ceil(this.pendingIssues.length / this.pageSize));
    if (this.pageIndex > lastPage) {
      this.pageIndex = lastPage;
    }
  }

  /**
   * A decision that did not go through: an HTTP error, or a 200 whose body says
   * `success: false`. Either way the report stays in the queue for another try.
   */
  private handleDecisionFailure(text: string, detail: unknown): void {
    console.error('[ADMIN] Decision failed:', detail);
    this.message.error(text);
    this.isProcessing = false;
  }

  private handleDecisionSuccess(decision: 'approve' | 'reject' | 'request_changes'): void {
    const processedIssueId = this.selectedIssue?.id;

    // Remove processed issue from pending list
    this.pendingIssues = this.pendingIssues.filter(issue => issue.id !== processedIssueId);
    this.clampPageIndex();

    // Clear from bulk selection if it was selected
    if (processedIssueId && this.selectedIssueIds.has(processedIssueId)) {
      this.selectedIssueIds.delete(processedIssueId);
    }

    // Always recalculate allSelected after removing an issue
    this.allSelected = this.pendingIssues.length > 0 &&
                       this.selectedIssueIds.size === this.pendingIssues.length;

    // Update stats
    if (this.adminStats) {
      this.adminStats.pendingReview--;
      this.adminStats.reviewedToday++;
      if (decision === 'approve') {
        this.adminStats.approved++;
      } else if (decision === 'reject') {
        this.adminStats.rejected++;
      }
    }

    this.closeApprovalModal();
    this.isProcessing = false;
  }

  // ============================================
  // Bulk Selection Methods
  // ============================================

  toggleSelectAll(checked: boolean): void {
    this.allSelected = checked;
    if (checked) {
      this.pendingIssues.forEach(issue => this.selectedIssueIds.add(issue.id));
    } else {
      this.selectedIssueIds.clear();
    }
  }

  toggleIssueSelection(issueId: string, checked: boolean): void {
    if (checked) {
      this.selectedIssueIds.add(issueId);
    } else {
      this.selectedIssueIds.delete(issueId);
    }
    // Update allSelected state
    this.allSelected = this.pendingIssues.length > 0 &&
                       this.selectedIssueIds.size === this.pendingIssues.length;
  }

  isIssueSelected(issueId: string): boolean {
    return this.selectedIssueIds.has(issueId);
  }

  get selectedCount(): number {
    return this.selectedIssueIds.size;
  }

  // ============================================
  // Bulk Approval Methods
  // ============================================

  openBulkApprovalModal(): void {
    if (this.selectedIssueIds.size === 0) {
      this.message.warning('Selectează cel puțin o problemă pentru aprobare în masă');
      return;
    }
    this.bulkApprovalNotes = '';
    this.isBulkApprovalModalVisible = true;
  }

  closeBulkApprovalModal(): void {
    this.isBulkApprovalModalVisible = false;
    this.bulkApprovalNotes = '';
  }

  submitBulkApproval(): void {
    if (this.selectedIssueIds.size === 0) {
      return;
    }

    this.isProcessing = true;
    const request: BulkApproveRequest = {
      issueIds: Array.from(this.selectedIssueIds),
      adminNotes: this.bulkApprovalNotes || undefined
    };

    console.log('[ADMIN] Submitting bulk approval for', request.issueIds.length, 'issues');

    this.apiService.bulkApproveIssues(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          console.log('[ADMIN] Bulk approval completed:', response);

          this.message.success(`${roCount(response.successfullyApproved, 'problemă aprobată', 'probleme aprobate')} cu succes`);

          if (response.failed > 0) {
            this.message.warning(roCount(response.failed, 'problemă nu a putut fi aprobată', 'probleme nu au putut fi aprobate'));
          }

          // Remove approved issues from the list
          const approvedIds = new Set(response.results
            .filter(r => r.success)
            .map(r => r.issueId));

          this.pendingIssues = this.pendingIssues.filter(issue => !approvedIds.has(issue.id));
          this.clampPageIndex();

          // Update stats
          if (this.adminStats) {
            this.adminStats.pendingReview -= response.successfullyApproved;
            this.adminStats.reviewedToday += response.successfullyApproved;
            this.adminStats.approved += response.successfullyApproved;
          }

          // Clear selection
          this.selectedIssueIds.clear();
          this.allSelected = false;

          this.closeBulkApprovalModal();
          this.isProcessing = false;
        },
        error: (error) => {
          console.error('[ADMIN] Bulk approval failed:', error);
          this.message.error('Aprobarea în masă a eșuat. Încearcă din nou.');
          this.isProcessing = false;
        }
      });
  }
}