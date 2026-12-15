import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';

import { ApiService } from '../../../services/api.service';
import { SupabaseAuthService } from '../../../services/supabase-auth.service';
import { selectAuthUser } from '../../../store/auth/auth.selectors';
import { CIVITI_MCP_ADMIN_URL } from '../../../constants/urls';
import { SetMcpAdminAccessResponse } from '../../../types/civica-api.types';
import { CopyButtonComponent } from '../../guides/assistant-guide/copy-button/copy-button.component';
import {
  ADMIN_ASSISTANT_PATH,
  ADMIN_CONNECTOR_CLIENT_ID,
  AccessErrorKind,
  CHANGE_ERROR_REASON,
  CIVITI_AUTH_HOST,
  CLAUDE_CODE_ADMIN_COMMAND,
  READ_ERROR_TEXT,
  accessErrorKind,
  isAccessAnswer,
  tokenSubject,
} from './admin-assistant.data';

/** What the page knows about the access. It only ever shows what the server said. */
type AccessState =
  | { kind: 'loading' }
  | { kind: 'known'; enabled: boolean }
  | { kind: 'unknown'; text: string; canRetry: boolean };

/** The button a notice carries. Each sends `enabled: false` and nothing else. */
type NoticeAction = 'retry-off' | 'close-again' | 'switch-off';

interface Notice {
  tone: 'ok' | 'warn' | 'bad';
  text: string;
  action?: NoticeAction;
}

/**
 * The account captured when the last load() started, from the auth store and never from
 * the token. Every PUT targets it, and only after the token's sub matches it.
 */
interface Account {
  id: string;
  email: string | null;
}

export const SESSION_CHANGED_TEXT = 'Sesiunea s-a schimbat într-un alt tab. Reîncarcă pagina.';
export const SESSION_EXPIRED_TEXT = 'Sesiunea a expirat. Autentifică-te din nou.';
export const ON_DONE_TEXT = 'Accesul e pornit. Continuă cu pasul 2 și conectează-ți asistentul.';
export const OFF_CLOSED_TEXT = 'Accesul e oprit. Am închis conexiunile de administrator deschise.';
export const OFF_NOTHING_OPEN_TEXT = 'Accesul e oprit. Nu era deschisă nicio conexiune de administrator.';
export const OFF_PARTIAL_TEXT =
  'Accesul e oprit, dar s-ar putea ca unele conexiuni să nu fi fost închise încă. Civiti le închide automat în cel mult 5 minute.';
export const OFF_FAILED_TEXT = 'Accesul NU a fost oprit.';
export const MAYBE_ON_TEXT = 'Accesul poate fi pornit. Dacă nu vrei asta, oprește-l.';
export const MAYBE_STILL_ON_TEXT = 'Accesul poate fi încă pornit.';

/**
 * Lets an admin switch their own MCP admin access on or off and shows how to connect
 * Claude through the admin connector. The switch only ever runs from the OK of a
 * confirmation dialog the admin opened with a click: the page reads no query
 * parameter or fragment, so no link can preselect, open or trigger it.
 */
@Component({
  selector: 'app-admin-assistant',
  standalone: true,
  imports: [RouterLink, NzButtonModule, NzIconModule, NzModalModule, CopyButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-assistant.component.html',
  styleUrls: ['./admin-assistant.component.scss'],
})
export class AdminAssistantComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly modal = inject(NzModalService);
  private readonly store = inject(Store);
  private readonly auth = inject(SupabaseAuthService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly user = this.store.selectSignal(selectAuthUser);
  private readonly enableDialog = viewChild.required<TemplateRef<unknown>>('enableDialog');
  private readonly disableDialog = viewChild.required<TemplateRef<unknown>>('disableDialog');

  readonly adminUrl = CIVITI_MCP_ADMIN_URL;
  readonly clientId = ADMIN_CONNECTOR_CLIENT_ID;
  readonly claudeCodeCommand = CLAUDE_CODE_ADMIN_COMMAND;
  readonly authHost = CIVITI_AUTH_HOST;
  readonly loginQuery = { returnUrl: ADMIN_ASSISTANT_PATH };
  readonly sessionExpiredText = SESSION_EXPIRED_TEXT;

  readonly account = signal<Account | null>(null);
  readonly access = signal<AccessState>({ kind: 'loading' });
  /** A request is in flight; the buttons stay disabled until it settles. */
  readonly busy = signal(false);
  readonly notice = signal<Notice | null>(null);
  /** Terminal: a 401 means the session is gone, so nothing here can act any more. */
  readonly sessionExpired = signal(false);

  readonly enabled = computed(() => {
    const state = this.access();
    return state.kind === 'known' && state.enabled;
  });
  readonly readError = computed(() => {
    const state = this.access();
    return state.kind === 'unknown' ? state : null;
  });
  readonly showSwitch = computed(() => !this.sessionExpired() && this.access().kind === 'known');
  readonly showConnect = computed(() => !this.sessionExpired() && this.enabled());

  ngOnInit(): void {
    this.load();
  }

  /** Reads the state for the signed-in admin, and fixes that account as the page's target. */
  load(): void {
    if (this.sessionExpired() || this.busy()) return;
    const user = this.user();
    if (!user?.id) {
      this.expire();
      return;
    }
    const account: Account = { id: user.id, email: user.email };
    this.account.set(account);
    this.access.set({ kind: 'loading' });
    this.notice.set(null);

    this.api.getMcpAdminAccess(account.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: res => {
        if (isAccessAnswer(res)) {
          this.access.set({ kind: 'known', enabled: res.enabled });
        } else {
          this.access.set({ kind: 'unknown', text: READ_ERROR_TEXT.server, canRetry: true });
        }
      },
      error: err => {
        const kind = accessErrorKind(err);
        if (kind === 'session') {
          this.expire();
          return;
        }
        this.access.set({ kind: 'unknown', text: READ_ERROR_TEXT[kind], canRetry: kind === 'offline' || kind === 'server' });
      },
    });
  }

  confirmEnable(): void {
    if (!this.canAct()) return;
    this.modal.confirm({
      nzTitle: 'Pornești accesul asistentului la moderare?',
      nzContent: this.enableDialog(),
      nzOkText: 'Pornește accesul',
      nzCancelText: 'Renunță',
      nzOkType: 'primary',
      nzAutofocus: 'cancel',
      nzOnOk: () => this.send(true),
    });
  }

  confirmDisable(): void {
    if (!this.canAct()) return;
    this.modal.confirm({
      nzTitle: 'Oprești accesul asistentului la moderare?',
      nzContent: this.disableDialog(),
      nzOkText: 'Oprește accesul',
      nzCancelText: 'Renunță',
      nzOkType: 'primary',
      nzOkDanger: true,
      nzAutofocus: 'cancel',
      nzOnOk: () => this.send(false),
    });
  }

  /**
   * Switching off again needs no dialog: it can only take access away. It also works while
   * the state is unknown after a change that couldn't be confirmed. There is no dialog-free
   * path that switches access on.
   */
  disableAgain(): void {
    this.send(false);
  }

  private canAct(): boolean {
    return !this.busy() && this.showSwitch();
  }

  /** The single place a PUT leaves from. */
  private send(enabled: boolean): void {
    const account = this.account();
    if (!account || this.busy() || this.sessionExpired()) return;
    // Switching on needs a state the server confirmed. Switching off only needs the page
    // not to be loading: it is the safe way out of an unknown state.
    const kind = this.access().kind;
    if (enabled ? kind !== 'known' : kind === 'loading') return;

    // The interceptor attaches whatever token is stored at send time. If another tab
    // signed in as someone else, that token is theirs: send nothing rather than act on
    // one account with another's session.
    if (tokenSubject(this.auth.getAccessToken()) !== account.id) {
      this.notice.set({ tone: 'bad', text: SESSION_CHANGED_TEXT });
      return;
    }

    this.busy.set(true);
    this.notice.set(null);
    this.api.setMcpAdminAccess(account.id, enabled).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: res => this.afterChange(enabled, res, account),
      error: err => this.afterChangeFailed(enabled, accessErrorKind(err), account),
    });
  }

  private afterChange(requested: boolean, res: SetMcpAdminAccessResponse, account: Account): void {
    if (!isAccessAnswer(res)) {
      this.recheck(requested, 'server', account);
      return;
    }
    this.busy.set(false);
    this.access.set({ kind: 'known', enabled: res.enabled });

    if (res.enabled !== requested) {
      this.notice.set(requested
        ? { tone: 'bad', text: `Accesul nu a fost pornit. ${CHANGE_ERROR_REASON.server}` }
        : { tone: 'bad', text: `${OFF_FAILED_TEXT} ${CHANGE_ERROR_REASON.server}`, action: 'retry-off' });
      return;
    }

    if (requested) {
      this.notice.set({ tone: 'ok', text: ON_DONE_TEXT });
    } else {
      const closedSome = res.revokedSessions > 0 || res.revokedAuthorizations > 0;
      this.notice.set({ tone: 'ok', text: closedSome ? OFF_CLOSED_TEXT : OFF_NOTHING_OPEN_TEXT });
    }
  }

  private afterChangeFailed(requested: boolean, kind: AccessErrorKind, account: Account): void {
    if (kind === 'session') {
      this.expire();
      return;
    }
    // A refused switch-on changed nothing. A lost or failed one may have, and a failed
    // switch-off always needs the truth, so those read the state again.
    if (requested && (kind === 'forbidden' || kind === 'no-profile')) {
      this.busy.set(false);
      this.notice.set({ tone: 'bad', text: `Accesul nu a fost pornit. ${CHANGE_ERROR_REASON[kind]}` });
      return;
    }
    this.recheck(requested, kind, account);
  }

  /**
   * Reads the state after a change went wrong. The shown state changes only on a
   * successful read; a failed read claims neither outcome.
   */
  private recheck(requested: boolean, kind: Exclude<AccessErrorKind, 'session'>, account: Account): void {
    const reason = CHANGE_ERROR_REASON[kind];
    // Neither outcome is confirmed, so the page stops showing a state: the one it had may be
    // wrong. It offers a re-read, and keeps a switch-off available, because that can only
    // take access away.
    const unconfirmed = (): void => {
      this.access.set({
        kind: 'unknown',
        text: `Nu am putut confirma dacă accesul a fost ${requested ? 'pornit' : 'oprit'}. ${reason}`,
        canRetry: true,
      });
      this.notice.set(requested
        ? { tone: 'warn', text: MAYBE_ON_TEXT, action: 'switch-off' }
        : { tone: 'warn', text: MAYBE_STILL_ON_TEXT, action: 'retry-off' });
    };

    this.api.getMcpAdminAccess(account.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: res => {
        this.busy.set(false);
        if (!isAccessAnswer(res)) {
          unconfirmed();
          return;
        }
        this.access.set({ kind: 'known', enabled: res.enabled });
        if (requested) {
          this.notice.set(res.enabled
            ? { tone: 'ok', text: ON_DONE_TEXT }
            : { tone: 'bad', text: `Accesul nu a fost pornit. ${reason}` });
        } else {
          this.notice.set(res.enabled
            ? { tone: 'bad', text: `${OFF_FAILED_TEXT} ${reason}`, action: 'retry-off' }
            : { tone: 'warn', text: OFF_PARTIAL_TEXT, action: 'close-again' });
        }
      },
      error: err => {
        this.busy.set(false);
        if (accessErrorKind(err) === 'session') {
          this.expire();
          return;
        }
        unconfirmed();
      },
    });
  }

  private expire(): void {
    this.sessionExpired.set(true);
    this.busy.set(false);
    this.notice.set(null);
  }
}
