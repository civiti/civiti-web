import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { Store } from '@ngrx/store';
import * as IssueActions from '../../store/issues/issue.actions';
import { IssueDetailResponse } from '../../types/civica-api.types';
import { AGENT_SENT_LABEL, issueAgentFileUrl, issueAgentPrompt } from '../../agent/issue-agent-file';
import { CopyButtonComponent } from '../guides/assistant-guide/copy-button/copy-button.component';

export interface AgentSendModalData {
    issue: IssueDetailResponse;
}

/**
 * "Trimite cu asistentul AI": one line to paste into an AI assistant, pointing it
 * to /issue/<id>.md, which holds the steps and the issue's data. "Am trimis" is
 * the fallback count for when the assistant could not record the petition itself.
 */
@Component({
    selector: 'app-agent-send-modal',
    standalone: true,
    imports: [RouterLink, NzButtonModule, NzIconModule, CopyButtonComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './agent-send-modal.component.html',
    styleUrl: './agent-send-modal.component.scss'
})
export class AgentSendModalComponent {
    private readonly _store = inject(Store);
    private readonly _modalRef = inject(NzModalRef);
    private readonly _data = inject<AgentSendModalData>(NZ_MODAL_DATA);

    readonly fileUrl = issueAgentFileUrl(this._data.issue.id);
    readonly prompt = issueAgentPrompt(this._data.issue.id);
    readonly promptStart = this.prompt.slice(0, this.prompt.indexOf(this.fileUrl));
    readonly promptEnd = this.prompt.slice(this.prompt.indexOf(this.fileUrl) + this.fileUrl.length);
    readonly sentLabel = AGENT_SENT_LABEL;

    /** Same count as "Am trimis email-ul" in the email dialog; the effect shows the result. */
    confirmSent(): void {
        this._store.dispatch(IssueActions.trackEmailSent({
            issueId: this._data.issue.id,
            targetAuthority: this._data.issue.authorities[0]?.email ?? ''
        }));
        this._modalRef.close(true);
    }
}
