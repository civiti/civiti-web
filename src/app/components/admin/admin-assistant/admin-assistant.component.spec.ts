import { TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockStore } from '@ngrx/store/testing';
import { ModalOptions, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';

import {
  AdminAssistantComponent,
  OFF_CLOSED_TEXT,
  MAYBE_ON_TEXT,
  MAYBE_STILL_ON_TEXT,
  OFF_FAILED_TEXT,
  OFF_NOTHING_OPEN_TEXT,
  OFF_PARTIAL_TEXT,
  ON_DONE_TEXT,
  SESSION_CHANGED_TEXT,
  SESSION_EXPIRED_TEXT,
} from './admin-assistant.component';
import { SupabaseAuthService } from '../../../services/supabase-auth.service';
import { initialAuthState, AuthUser } from '../../../store/auth/auth.state';
import { ngZorroIcons } from '../../../providers/ng-zorro.providers';
import { environment } from '../../../../environments/environment';
import { CIVITI_MCP_ADMIN_URL } from '../../../constants/urls';

const ADMIN_ID = '6f1c2a9e-4b7d-4e2a-9c1f-0a1b2c3d4e5f';
const OTHER_ID = 'a0b1c2d3-e4f5-4a6b-8c7d-9e0f1a2b3c4d';

/** A JWT with real base64url segments: no padding, `-` and `_` where base64 has `+` and `/`. */
function fakeJwt(claims: Record<string, unknown>): string {
  const encode = (value: unknown): string => {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    const binary = Array.from(bytes, b => String.fromCharCode(b)).join('');
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.c2lnbmF0dXJl`;
}

const adminUser: AuthUser = {
  id: ADMIN_ID,
  email: 'admin@civiti.ro',
  displayName: 'Ana Administrator',
  photoUrl: null,
  authProvider: 'email',
  emailVerified: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  lastLoginAt: new Date('2026-12-15T00:00:00Z'),
  role: 'admin',
};

describe('AdminAssistantComponent', () => {
  let http: HttpTestingController;
  let token: string | null;
  // Read per test: another spec rewrites environment.apiUrl at runtime, and ApiService
  // takes whatever it is when TestBed creates it.
  let accessUrl: string;

  beforeEach(async () => {
    accessUrl = `${environment.apiUrl}/admin/users/${ADMIN_ID}/mcp-admin-access`;
    token = fakeJwt({ sub: ADMIN_ID, user_metadata: { full_name: 'Ștefan Țăranu' }, role: 'authenticated' });

    await TestBed.configureTestingModule({
      imports: [AdminAssistantComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideMockStore({
          initialState: { auth: { ...initialAuthState, isInitialized: true, isAuthenticated: true, user: adminUser } },
        }),
        ngZorroIcons,
        { provide: SupabaseAuthService, useValue: { getAccessToken: () => token } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  interface Page {
    fixture: ComponentFixture<AdminAssistantComponent>;
    el: HTMLElement;
    confirm: jasmine.Spy;
    dialog: () => ModalOptions;
  }

  /**
   * Creates the page and spies on the REAL NzModalService the component resolves. That
   * only works if the component imports NzModalModule: the service is not provided in root.
   */
  function openPage(): Page {
    const fixture = TestBed.createComponent(AdminAssistantComponent);
    fixture.detectChanges();
    const modal = fixture.debugElement.injector.get(NzModalService);
    let captured: ModalOptions | undefined;
    const confirm = spyOn(modal, 'confirm').and.callFake((options?: ModalOptions) => {
      captured = options;
      return {} as NzModalRef;
    });
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      confirm,
      dialog: () => {
        if (!captured) throw new Error('no dialog was opened');
        return captured;
      },
    };
  }

  /** Opens the page and answers its first GET. */
  function pageWithAccess(enabled: boolean): Page {
    const page = openPage();
    http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled });
    page.fixture.detectChanges();
    return page;
  }

  function button(page: Page, text: string): HTMLButtonElement | undefined {
    return Array.from(page.el.querySelectorAll('button')).find(b => b.textContent?.includes(text));
  }

  function click(page: Page, text: string): void {
    const target = button(page, text);
    if (!target) throw new Error(`no button "${text}"`);
    target.click();
    page.fixture.detectChanges();
  }

  function pressOk(page: Page): void {
    (page.dialog().nzOnOk as () => void)();
    page.fixture.detectChanges();
  }

  function expectNoPut(): void {
    http.expectNone(req => req.method === 'PUT');
  }

  const squash = (text: string): string => text.replace(/\s+/g, ' ').trim();

  /** Renders the body of the dialog that was opened, the way NzModalService would. */
  function dialogText(page: Page): string {
    const content = page.dialog().nzContent;
    if (!(content instanceof TemplateRef)) throw new Error('the dialog body is not a template');
    const view = content.createEmbeddedView({});
    view.detectChanges();
    const text = squash(view.rootNodes.map((node: Node) => node.textContent ?? '').join(' '));
    view.destroy();
    return text;
  }

  const statusLabel = (page: Page) => page.el.querySelector('.c-status')?.textContent?.trim();
  const noticeText = (page: Page) => page.el.querySelector('.notice__text')?.textContent?.trim();
  const readErrorText = (page: Page) => page.el.querySelector('.read-error__text')?.textContent?.trim();
  const step2Open = (page: Page) => page.el.querySelector('.connector-url') !== null;

  it('reads the access of the signed-in admin and does nothing on its own', () => {
    const page = openPage();

    const get = http.expectOne(accessUrl);
    expect(get.request.method).toBe('GET');
    get.flush({ enabled: false });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Oprit');
    expect(page.confirm).not.toHaveBeenCalled();
    expectNoPut();
  });

  it('keeps step 2 locked while access is off or still loading', () => {
    const page = openPage();
    expect(step2Open(page)).toBeFalse();

    http.expectOne(accessUrl).flush({ enabled: false });
    page.fixture.detectChanges();

    expect(step2Open(page)).toBeFalse();
    expect(page.el.textContent).not.toContain(CIVITI_MCP_ADMIN_URL);
    expect(page.el.textContent).toContain('Pornește întâi accesul.');
  });

  it('switches on only from the dialog OK, for the own id, and opens step 2', () => {
    const page = pageWithAccess(false);

    click(page, 'Pornește accesul');
    expect(page.confirm).toHaveBeenCalledTimes(1);
    expect(page.dialog().nzOkText).toBe('Pornește accesul');
    expectNoPut();

    pressOk(page);
    const put = http.expectOne({ method: 'PUT', url: accessUrl });
    expect(put.request.body).toEqual({ enabled: true });
    put.flush({ enabled: true, revokedSessions: 0, revokedAuthorizations: 0 });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Pornit');
    expect(noticeText(page)).toBe(ON_DONE_TEXT);
    expect(step2Open(page)).toBeTrue();
    expect(page.el.querySelector('.connector-url')?.textContent).toBe(CIVITI_MCP_ADMIN_URL);
    expect(page.el.querySelector('.client-id')?.textContent).toBe('claude-ai-admin');
    expect(page.el.querySelector('.command')?.textContent).toContain('--client-id claude-code -s user civiti-admin');
  });

  it('the switch-on dialog says what the assistant can do and who should switch it on', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');

    const text = dialogText(page);
    expect(text).toContain('să citească sesizările care așteaptă moderarea');
    expect(text).toContain('să propună aprobarea, respingerea sau cererea de modificări');
    expect(text).toContain('Fiecare decizie are nevoie de confirmarea ta explicită în conversație și se înregistrează pe numele tău.');
    expect(text).toContain(
      'Pornirea închide pe loc orice conexiune de administrator făcută înainte. ' +
      'De aceea, conectează-te abia după ce ai pornit accesul.');
    expect(text).toContain('Îl poți opri oricând de pe această pagină.');
    // The server ends older admin tokens at switch-on, so there is no waiting period to explain.
    expect(text).not.toContain('15 minute');
    expect(text).toContain('Pornește-l doar dacă urmează să-ți conectezi chiar tu asistentul.');
    expectNoPut();
  });

  it('tells the admin what to check on the approval page and how to get back here', () => {
    const page = pageWithAccess(false);
    const text = squash(page.el.textContent ?? '');

    expect(text).toContain(
      'Aprobă doar dacă pagina de autorizare s-a deschis imediat după ce ai apăsat tu Connect în Claude. ' +
      'Dacă ai ajuns acolo dintr-un link primit (email, chat, document), apasă Deny, chiar dacă textul pare corect.');
    expect(text).toContain('Verifică adresa din bară: civiti-auth-production.up.railway.app.');
    expect(text).toContain('„Civiti admin access is switched off”');
    expect(text).toContain('Ca să oprești accesul asistentului la moderare, oprește-l de pe această pagină.');
    expect(text).toContain('civiti.ro → Admin → Asistent AI');
  });

  it('shows the state the server returned, not the one it asked for', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    http.expectOne({ method: 'PUT', url: accessUrl }).flush({ enabled: false, revokedSessions: 0, revokedAuthorizations: 0 });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Oprit');
    expect(step2Open(page)).toBeFalse();
    expect(noticeText(page)).toContain('Accesul nu a fost pornit.');
  });

  it('disables the switch while the request is in flight', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    expect(button(page, 'Pornește accesul')?.disabled).toBeTrue();
    http.expectOne({ method: 'PUT', url: accessUrl }).flush({ enabled: true, revokedSessions: 0, revokedAuthorizations: 0 });
  });

  describe('switching off', () => {
    it('asks first, as a dangerous action, then reports that open connections were closed', () => {
      const page = pageWithAccess(true);

      click(page, 'Oprește accesul');
      expect(page.dialog().nzOkDanger).toBeTrue();
      const text = dialogText(page);
      expect(text).toContain('Se închid deodată toate conexiunile asistenților făcute prin conectorul de administrator.');
      expect(text).toContain('Până te conectezi din nou, nu mai merg nici instrumentele obișnuite Civiti din acel conector.');
      expect(text).not.toContain('15 minute');
      expectNoPut();

      pressOk(page);
      const put = http.expectOne({ method: 'PUT', url: accessUrl });
      expect(put.request.body).toEqual({ enabled: false });
      // Sessions can be 0 while grants were still revoked: either count means "closed".
      put.flush({ enabled: false, revokedSessions: 0, revokedAuthorizations: 2 });
      page.fixture.detectChanges();

      expect(statusLabel(page)).toBe('Oprit');
      expect(noticeText(page)).toBe(OFF_CLOSED_TEXT);
      expect(noticeText(page)).not.toMatch(/\d/);
      expect(step2Open(page)).toBeFalse();
    });

    it('says so when no connection was open', () => {
      const page = pageWithAccess(true);
      click(page, 'Oprește accesul');
      pressOk(page);

      http.expectOne({ method: 'PUT', url: accessUrl }).flush({ enabled: false, revokedSessions: 0, revokedAuthorizations: 0 });
      page.fixture.detectChanges();

      expect(noticeText(page)).toBe(OFF_NOTHING_OPEN_TEXT);
    });

    it('after a server error, re-reads; when access is off it offers to close the connections again', () => {
      const page = pageWithAccess(true);
      click(page, 'Oprește accesul');
      pressOk(page);

      http.expectOne({ method: 'PUT', url: accessUrl }).flush(null, { status: 500, statusText: 'Server Error' });
      // Nothing changes on screen until the re-read answers.
      page.fixture.detectChanges();
      expect(statusLabel(page)).toBe('Pornit');

      http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled: false });
      page.fixture.detectChanges();

      expect(statusLabel(page)).toBe('Oprit');
      expect(noticeText(page)).toBe(OFF_PARTIAL_TEXT);

      // The retry only ever switches off, so it needs no second dialog.
      click(page, 'Închide din nou conexiunile');
      expect(page.confirm).toHaveBeenCalledTimes(1);
      const again = http.expectOne({ method: 'PUT', url: accessUrl });
      expect(again.request.body).toEqual({ enabled: false });
      again.flush({ enabled: false, revokedSessions: 1, revokedAuthorizations: 1 });
      page.fixture.detectChanges();

      expect(noticeText(page)).toBe(OFF_CLOSED_TEXT);
    });

    it('after a server error, says plainly when access is still on', () => {
      const page = pageWithAccess(true);
      click(page, 'Oprește accesul');
      pressOk(page);

      http.expectOne({ method: 'PUT', url: accessUrl }).flush(null, { status: 503, statusText: 'Unavailable' });
      http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled: true });
      page.fixture.detectChanges();

      expect(statusLabel(page)).toBe('Pornit');
      expect(noticeText(page)).toContain(OFF_FAILED_TEXT);
      expect(page.el.querySelector('.notice')?.getAttribute('role')).toBe('alert');
      expect(button(page, 'Încearcă din nou să oprești accesul')).toBeDefined();
    });

    it('stops claiming a state when the re-read fails too, and lets the admin retry the switch-off', () => {
      const page = pageWithAccess(true);
      click(page, 'Oprește accesul');
      pressOk(page);

      http.expectOne({ method: 'PUT', url: accessUrl }).error(new ProgressEvent('error'));
      http.expectOne({ method: 'GET', url: accessUrl }).error(new ProgressEvent('error'));
      page.fixture.detectChanges();

      expect(statusLabel(page)).toBeUndefined();
      expect(readErrorText(page)).toContain('Nu am putut confirma dacă accesul a fost oprit.');
      expect(readErrorText(page)).toContain('conexiunea la internet');
      expect(noticeText(page)).toBe(MAYBE_STILL_ON_TEXT);
      expect(step2Open(page)).toBeFalse();

      click(page, 'Încearcă din nou să oprești accesul');
      const put = http.expectOne({ method: 'PUT', url: accessUrl });
      expect(put.request.body).toEqual({ enabled: false });
      put.flush({ enabled: false, revokedSessions: 0, revokedAuthorizations: 0 });
      page.fixture.detectChanges();

      expect(statusLabel(page)).toBe('Oprit');
    });
  });

  describe('an expired session (401)', () => {
    function expectSessionExpired(page: Page): void {
      expect(page.el.querySelector('.session-expired')?.textContent?.trim()).toBe(SESSION_EXPIRED_TEXT);
      const link = page.el.querySelector('a[href^="/auth/login"]');
      expect(link?.getAttribute('href')).toBe('/auth/login?returnUrl=%2Fadmin%2Fasistent-ai');
      expect(button(page, 'Pornește accesul')).toBeUndefined();
      expect(button(page, 'Oprește accesul')).toBeUndefined();
      expect(page.el.querySelector('#step2-title')).toBeNull();
      expect(statusLabel(page)).toBeUndefined();
    }

    it('on the first read hides the switch and step 2 and links to sign-in', () => {
      const page = openPage();
      http.expectOne(accessUrl).flush(null, { status: 401, statusText: 'Unauthorized' });
      page.fixture.detectChanges();

      expectSessionExpired(page);
    });

    it('on a change is final: no re-read, no switch', () => {
      const page = pageWithAccess(true);
      click(page, 'Oprește accesul');
      pressOk(page);

      http.expectOne({ method: 'PUT', url: accessUrl }).flush(null, { status: 401, statusText: 'Unauthorized' });
      page.fixture.detectChanges();

      http.expectNone({ method: 'GET', url: accessUrl });
      expectSessionExpired(page);
    });
  });

  describe('the token that would be sent belongs to another account', () => {
    it('still reads the account from the store, and switches nothing', () => {
      // The token says OTHER_ID from the start: the page must target the store's user,
      // never the token's, and then refuse to act with a token that isn't theirs.
      token = fakeJwt({ sub: OTHER_ID });
      const page = openPage();

      http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled: false });
      http.expectNone(req => req.url.includes(OTHER_ID));
      page.fixture.detectChanges();

      click(page, 'Pornește accesul');
      pressOk(page);

      expectNoPut();
      expect(noticeText(page)).toBe(SESSION_CHANGED_TEXT);
    });

    it('sends no PUT and asks for a reload', () => {
      const page = pageWithAccess(false);
      token = fakeJwt({ sub: OTHER_ID });

      click(page, 'Pornește accesul');
      pressOk(page);

      expectNoPut();
      expect(noticeText(page)).toBe(SESSION_CHANGED_TEXT);
      expect(statusLabel(page)).toBe('Oprit');
    });

    it('sends no PUT when there is no readable token at all', () => {
      const page = pageWithAccess(true);
      token = null;

      click(page, 'Oprește accesul');
      pressOk(page);

      expectNoPut();
      expect(noticeText(page)).toBe(SESSION_CHANGED_TEXT);
    });
  });

  it('maps a 403 on switching on to the reload message without re-reading', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    http.expectOne({ method: 'PUT', url: accessUrl }).flush(null, { status: 403, statusText: 'Forbidden' });
    page.fixture.detectChanges();

    http.expectNone({ method: 'GET', url: accessUrl });
    expect(noticeText(page)).toBe('Accesul nu a fost pornit. Nu poți schimba accesul pentru alt cont. Reîncarcă pagina.');
    expect(statusLabel(page)).toBe('Oprit');
  });

  it('re-reads after a lost switch-on response and believes only the read', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    http.expectOne({ method: 'PUT', url: accessUrl }).error(new ProgressEvent('error'));
    http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled: true });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Pornit');
    expect(step2Open(page)).toBeTrue();
  });

  it('after a lost switch-on whose re-read fails too, shows no state and keeps a switch-off within reach', () => {
    // The server may have switched access on. The page must neither show "Oprit" nor offer
    // only "Pornește accesul".
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    http.expectOne({ method: 'PUT', url: accessUrl }).error(new ProgressEvent('error'));
    http.expectOne({ method: 'GET', url: accessUrl }).error(new ProgressEvent('error'));
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBeUndefined();
    expect(button(page, 'Pornește accesul')).toBeUndefined();
    expect(readErrorText(page)).toContain('Nu am putut confirma dacă accesul a fost pornit.');
    expect(noticeText(page)).toBe(MAYBE_ON_TEXT);
    expect(step2Open(page)).toBeFalse();

    click(page, 'Oprește accesul');
    const put = http.expectOne({ method: 'PUT', url: accessUrl });
    expect(put.request.body).toEqual({ enabled: false });
    put.flush({ enabled: false, revokedSessions: 0, revokedAuthorizations: 0 });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Oprit');
    expect(button(page, 'Pornește accesul')).toBeDefined();
  });

  it('after an unconfirmed switch-on, a re-read shows whatever the server says', () => {
    const page = pageWithAccess(false);
    click(page, 'Pornește accesul');
    pressOk(page);

    http.expectOne({ method: 'PUT', url: accessUrl }).error(new ProgressEvent('error'));
    http.expectOne({ method: 'GET', url: accessUrl }).error(new ProgressEvent('error'));
    page.fixture.detectChanges();

    click(page, 'Încearcă din nou');
    http.expectOne({ method: 'GET', url: accessUrl }).flush({ enabled: true });
    page.fixture.detectChanges();

    expect(statusLabel(page)).toBe('Pornit');
    expect(noticeText(page)).toBeUndefined();
    expect(step2Open(page)).toBeTrue();
    expectNoPut();
  });

  it('explains a missing profile on the first read and hides the switch', () => {
    const page = openPage();
    http.expectOne(accessUrl).flush({ error: 'not found' }, { status: 404, statusText: 'Not Found' });
    page.fixture.detectChanges();

    expect(page.el.textContent).toContain('Nu am găsit profilul tău Civiti.');
    expect(button(page, 'Pornește accesul')).toBeUndefined();
    expect(step2Open(page)).toBeFalse();
  });
});
