import { Component, DestroyRef, inject, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timeout } from 'rxjs';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NgZorroModule } from '../../shared/ng-zorro.module';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import * as IssueActions from '../../store/issues/issue.actions';
import { selectIsAuthenticated } from '../../store/auth/auth.selectors';
import { ApiService } from '../../services/api.service';
import { IssueDetailResponse, IssueAuthorityResponse, PetitionBodyResponse } from '../../types/civica-api.types';
import { SITE_URL } from '../../constants/urls';

/**
 * Max wait for the AI petition-body call. Just above the server's own 30 s limit:
 * giving up earlier would discard an answer the report was already sent for.
 */
const AI_TIMEOUT_MS = 35000;

export interface EmailModalData {
    issue: IssueDetailResponse;
    authorities: IssueAuthorityResponse[];
}

interface EmailTemplate {
    subject: string;
    body: string;
}

/** What the last press of the AI button led to, shown next to it. */
interface AiResult {
    tone: 'ok' | 'neutral' | 'bad';
    text: string;
}

@Component({
    selector: 'app-email-modal',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        NgZorroModule
    ],
    templateUrl: './email-modal.component.html',
    styleUrl: './email-modal.component.scss'
})
export class EmailModalComponent implements OnInit {
    private _store = inject(Store<AppState>);
    private _message = inject(NzMessageService);
    private _modalRef = inject(NzModalRef);
    private _api = inject(ApiService);
    private _destroyRef = inject(DestroyRef);

    issue: IssueDetailResponse;
    authorities: IssueAuthorityResponse[];

    emailTemplate: EmailTemplate | null = null;

    /** The editable body shown in the textarea (the standard text, until the person asks for an AI one). */
    bodyModel = '';

    /** Whether an AI generation request is in flight (drives the spinner). */
    isGenerating = false;

    /** True once an AI-composed body has replaced the standard text. */
    aiGenerated = false;

    /** True once the user has manually edited the body since the last generation. */
    userHasEdited = false;

    readonly aiResult = signal<AiResult | null>(null);

    /** Only authenticated users can call the auth-gated AI endpoint. */
    readonly canUseAI = this._store.selectSignal(selectIsAuthenticated);

    // Copy state tracking for button feedback
    copyStates = {
        subject: false,
        body: false
    };

    // Per-authority copy state tracking
    emailCopyStates: boolean[] = [];

    constructor(@Inject(NZ_MODAL_DATA) public data: EmailModalData) {
        this.issue = data.issue;
        this.authorities = data.authorities;
        this.emailCopyStates = new Array(this.authorities.length).fill(false);
    }

    ngOnInit(): void {
        // The standard text is valid and legally compliant on its own. An AI text
        // means sending the report to Anthropic, so it waits for the person to ask.
        this.generateEmailTemplate();
        this.bodyModel = this.emailTemplate?.body ?? '';
    }

    /**
     * Request an AI-composed petition body and put it in the editable field. Only
     * ever called by a press of the button, behind a popconfirm when the text was
     * edited, so the answer always replaces the text. Without a new text (error,
     * timeout, AI unavailable) the current one stays and the person is told.
     */
    generateWithAI(): void {
        if (this.isGenerating || !this.issue?.id) return;
        this.isGenerating = true;
        this.aiResult.set(null);

        // The first press may use the server's cached text; asking again wants another one.
        this._api.generatePetitionBody(this.issue.id, { regenerate: this.aiGenerated })
            .pipe(timeout(AI_TIMEOUT_MS), takeUntilDestroyed(this._destroyRef))
            .subscribe({
                next: (response: PetitionBodyResponse) => {
                    this.isGenerating = false;

                    // When the AI gives nothing, the server still answers 200, with the
                    // standard text and this flag. That text must not pass as an AI one.
                    if (!response?.body?.trim() || response.usedOriginalText || response.body === this.bodyModel) {
                        this.aiResult.set({
                            tone: 'neutral',
                            text: 'Nu am primit un text nou de la AI. Textul de mai jos a rămas neschimbat.'
                        });
                        return;
                    }

                    this.bodyModel = response.body;
                    this.aiGenerated = true;
                    this.userHasEdited = false;
                    this.aiResult.set({
                        tone: 'ok',
                        text: 'Am înlocuit textul cu unul scris de AI. Verifică-l înainte să îl trimiți.'
                    });
                },
                error: (error) => {
                    this.isGenerating = false;
                    console.error('[EMAIL MODAL] AI petition body generation failed:', error);
                    // After a 401 the interceptor has ended the session, so the button is gone too.
                    const next = error?.status === 401
                        ? 'Conectează-te din nou ca să folosești AI.'
                        : 'Încearcă din nou peste un minut.';
                    this.aiResult.set({
                        tone: 'bad',
                        text: `Nu am reușit să scriem textul cu AI. Textul de mai jos a rămas neschimbat. ${next}`
                    });
                }
            });
    }

    /** Called by the editable textarea; marks the body as user-modified. */
    onBodyChange(value: string): void {
        this.bodyModel = value;
        this.userHasEdited = true;
        // It describes the text as it was before this edit.
        this.aiResult.set(null);
    }

    /**
     * Generate read-only email template with placeholders for user to fill in their email client
     * Compliant with Romanian petition law (OG 27/2002 and Legii 233/2002)
     */
    private generateEmailTemplate(): void {
        if (!this.issue || !this.authorities.length) return;

        // Legally-compliant subject format
        const subject = `Petiție - [NUMELE TĂU COMPLET] - ${this.issue.title}`;

        // Build location string from available fields
        const locationParts = [this.issue.address];
        if (this.issue.district) locationParts.push(this.issue.district);
        const locationString = locationParts.filter(Boolean).join(', ') || 'Locație nespecificată';

        // Build the deterministic argument core (problem → impact → demand), mirroring the
        // backend BuildFallbackCore so this fallback matches the server-composed body.
        const coreParts: string[] = [];
        if (this.issue.description?.trim()) coreParts.push(this.issue.description.trim());
        if (this.issue.communityImpact?.trim()) coreParts.push(this.issue.communityImpact.trim());
        coreParts.push(this.issue.desiredOutcome?.trim()
            || 'Vă solicit să luați măsurile necesare pentru remedierea acestei probleme în cel mai scurt timp posibil.');
        const core = coreParts.join('\n\n');

        // Build photos section
        const photoCount = this.issue.photos?.length || 0;
        const photosSection = photoCount > 0
            ? `La prezenta petiție anexez ${photoCount} ${photoCount === 1 ? 'fotografie care documentează' : 'fotografii care documentează'} problema semnalată.\n`
            : '';

        // Mirrors the backend AssemblePetitionBody scaffold (Civiti.Infrastructure
        // ClaudeEnhancementService) so this fallback matches the server-composed body.
        const body = `Către: [NUMELE AUTORITĂȚII]

Subsemnatul/a [NUMELE TĂU COMPLET], cu domiciliul în [ADRESA TA DE DOMICILIU], vă adresez următoarea petiție:

Problemă: ${this.issue.title}
Locație: ${locationString}

${core}

${photosSection}Documentație completă: ${SITE_URL}/issue/${this.issue.id}

Conform O.G. 27/2002, vă rog să îmi comunicați numărul de înregistrare al petiției și răspunsul în termenul legal de 30 de zile.

Cu stimă,
[NUMELE TĂU COMPLET]
Telefon: [NUMĂRUL TĂU DE TELEFON]`;

        this.emailTemplate = { subject, body };
    }

    /**
     * Copy specific authority email to clipboard
     */
    copyAuthorityEmail(index: number): void {
        const authority = this.authorities[index];
        if (!authority) return;

        navigator.clipboard.writeText(authority.email).then(() => {
            this._message.success(`Email copiat: ${authority.name}`);
            this.emailCopyStates[index] = true;
            setTimeout(() => {
                this.emailCopyStates[index] = false;
            }, 2000);
        }).catch(() => {
            this._message.error('Nu s-a putut copia în clipboard');
        });
    }

    /**
     * Copy email subject to clipboard
     */
    copySubject(): void {
        if (!this.emailTemplate) return;
        this.copyToClipboard(this.emailTemplate.subject, 'subject');
    }

    /**
     * Copy email body to clipboard (the current, possibly user-edited, text)
     */
    copyBody(): void {
        if (!this.bodyModel?.trim()) return;
        this.copyToClipboard(this.bodyModel, 'body');
    }

    /**
     * Generic copy to clipboard with state feedback
     */
    private copyToClipboard(text: string, type: 'subject' | 'body'): void {
        navigator.clipboard.writeText(text).then(() => {
            this._message.success('Copiat în clipboard!');
            this.copyStates[type] = true;
            setTimeout(() => {
                this.copyStates[type] = false;
            }, 2000);
        }).catch(() => {
            this._message.error('Nu s-a putut copia în clipboard');
        });
    }

    /**
     * Called when user clicks "Am trimis email-ul" to confirm and track
     * Dispatches a single tracking action regardless of number of authorities
     */
    confirmEmailSent(): void {
        // Track email sent once - use first authority for logging purposes
        const primaryAuthority = this.authorities[0]?.email || '';
        this._store.dispatch(IssueActions.trackEmailSent({
            issueId: this.issue.id,
            targetAuthority: primaryAuthority
        }));

        // Close modal - effect will show appropriate message after API responds
        this._modalRef.close(true);
    }

    /**
     * Close modal without tracking
     */
    onCancel(): void {
        this._modalRef.close(false);
    }
}