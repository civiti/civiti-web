import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NEVER, Subject } from 'rxjs';

import { EmailModalComponent, EmailModalData } from './email-modal.component';
import { ApiService } from '../../services/api.service';
import { ngZorroIcons } from '../../providers/ng-zorro.providers';
import { selectIsAuthenticated } from '../../store/auth/auth.selectors';
import { PetitionBodyResponse } from '../../types/civica-api.types';

const NOTICE = 'Trimitem textele, categoria, adresa și sectorul din sesizare către Anthropic (serviciul Claude), '
  + 'o companie din SUA. Nu trimitem numele tău și nici ce scrii în căsuța de mai jos.';

const data = {
  issue: {
    id: 'a',
    title: 'Groapă pe strada Exemplu',
    description: 'O groapă adâncă în dreptul numărului 1.',
    address: 'Str. Exemplu 1',
    photos: []
  },
  authorities: [{ name: 'Primăria Exemplu', email: 'primaria@example.com' }]
} as unknown as EmailModalData;

describe('EmailModalComponent', () => {
  let api: jasmine.SpyObj<ApiService>;
  let answer: Subject<PetitionBodyResponse>;
  let fixture: ComponentFixture<EmailModalComponent>;
  let host: HTMLElement;
  let standardText: string;

  function open(isAuthenticated: boolean): void {
    TestBed.configureTestingModule({
      imports: [EmailModalComponent],
      providers: [
        provideNoopAnimations(),
        provideMockStore({ selectors: [{ selector: selectIsAuthenticated, value: isAuthenticated }] }),
        ngZorroIcons,
        { provide: ApiService, useValue: api },
        { provide: NzModalRef, useValue: jasmine.createSpyObj<NzModalRef>('NzModalRef', ['close']) },
        { provide: NZ_MODAL_DATA, useValue: data }
      ]
    });
    fixture = TestBed.createComponent(EmailModalComponent);
    host = fixture.nativeElement;
    // The popconfirm restores focus, which only works on an element in the page.
    document.body.appendChild(host);
    settle();
    standardText = textarea().value;
  }

  /** ngModel writes in a microtask, the spinner and the overlay in timers. */
  function settle(): void {
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
  }

  const plain = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const textarea = () => host.querySelector('textarea') as HTMLTextAreaElement;
  const aiButton = () => host.querySelector('.ai-button') as HTMLButtonElement;
  const badge = () => plain(host.querySelector('.ai-badge'));
  const status = () => plain(host.querySelector('[role="status"]'));
  const question = () => document.querySelector('.ant-popover');

  function press(): void {
    aiButton().click();
    settle();
  }

  function reply(response: PetitionBodyResponse): void {
    // Each request gets its own answer, so the next press finds a new one waiting.
    const current = answer;
    answer = new Subject();
    current.next(response);
    current.complete();
    settle();
  }

  function type(text: string): void {
    textarea().value = text;
    textarea().dispatchEvent(new Event('input'));
    settle();
  }

  beforeEach(() => {
    answer = new Subject();
    api = jasmine.createSpyObj<ApiService>('ApiService', ['generatePetitionBody']);
    api.generatePetitionBody.and.callFake(() => answer);
  });

  afterEach(() => host.remove());

  it('asks the server for nothing until the button is pressed', fakeAsync(() => {
    open(true);

    expect(api.generatePetitionBody).not.toHaveBeenCalled();
    expect(standardText).toContain('O groapă adâncă în dreptul numărului 1.');
    expect(plain(aiButton())).toBe('Scrie cu AI');
    expect(badge()).toBe('');
    flush();
  }));

  it('says what goes to Anthropic before any press, and ties it to the button', fakeAsync(() => {
    open(true);

    const notice = document.getElementById(aiButton().getAttribute('aria-describedby')!);
    expect(plain(notice)).toBe(NOTICE);
    flush();
  }));

  it('shows a signed-out person the standard text and no button', fakeAsync(() => {
    open(false);

    expect(aiButton()).toBeNull();
    expect(plain(host)).not.toContain('Anthropic');
    expect(standardText).toContain('O groapă adâncă în dreptul numărului 1.');
    expect(api.generatePetitionBody).not.toHaveBeenCalled();
    flush();
  }));

  it('replaces the text on the first press and asks for another one on the second', fakeAsync(() => {
    open(true);

    press();
    expect(api.generatePetitionBody).toHaveBeenCalledOnceWith('a', { regenerate: false });

    reply({ body: 'Text de la AI' });
    expect(textarea().value).toBe('Text de la AI');
    expect(badge()).toBe('Scris cu AI');
    expect(status()).toContain('Am înlocuit textul');
    expect(plain(aiButton())).toBe('Regenerează');

    press();
    expect(api.generatePetitionBody).toHaveBeenCalledTimes(2);
    expect(api.generatePetitionBody.calls.mostRecent().args).toEqual(['a', { regenerate: true }]);

    reply({ body: 'Alt text de la AI' });
    expect(textarea().value).toBe('Alt text de la AI');
    flush();
  }));

  it('locks the text and ignores further presses while it waits', fakeAsync(() => {
    open(true);

    press();
    expect(textarea().readOnly).toBeTrue();
    expect(status()).toBe('Se scrie textul cu AI…');
    press();
    expect(api.generatePetitionBody).toHaveBeenCalledTimes(1);

    reply({ body: 'Text de la AI' });
    expect(textarea().readOnly).toBeFalse();
    flush();
  }));

  it('asks before it replaces an edited text, and sends nothing if the answer is no', fakeAsync(() => {
    open(true);
    type('Textul meu');

    aiButton().focus();
    press();
    expect(plain(question())).toContain('Textul scris de AI va înlocui modificările tale.');
    expect(plain(document.activeElement)).toBe('Renunță');

    (document.activeElement as HTMLButtonElement).click();
    settle();
    expect(api.generatePetitionBody).not.toHaveBeenCalled();
    expect(textarea().value).toBe('Textul meu');
    expect(document.activeElement).toBe(aiButton());
    flush();
  }));

  it('replaces an edited text once the person agrees', fakeAsync(() => {
    open(true);
    type('Textul meu');

    press();
    (question()!.querySelector('.ant-btn-primary') as HTMLButtonElement).click();
    settle();
    expect(api.generatePetitionBody).toHaveBeenCalledOnceWith('a', { regenerate: false });

    reply({ body: 'Text de la AI' });
    expect(textarea().value).toBe('Text de la AI');

    type('Text de la AI, cu ceva în plus');
    expect(badge()).toBe('Scris cu AI, modificat de tine');
    expect(status()).toBe('');
    flush();
  }));

  it('keeps the text and says so when the request fails', fakeAsync(() => {
    spyOn(console, 'error');
    open(true);

    press();
    answer.error(new Error('500'));
    settle();

    expect(textarea().value).toBe(standardText);
    expect(textarea().readOnly).toBeFalse();
    expect(status()).toContain('Nu am reușit');
    expect(badge()).toBe('');
    expect(plain(aiButton())).toBe('Scrie cu AI');
    flush();
  }));

  it('waits longer than the server does, then gives up and says so', fakeAsync(() => {
    spyOn(console, 'error');
    api.generatePetitionBody.and.returnValue(NEVER);
    open(true);

    press();
    tick(30_000);
    settle();
    expect(textarea().readOnly).toBeTrue();

    tick(5_000);
    settle();
    expect(textarea().value).toBe(standardText);
    expect(status()).toContain('Nu am reușit');
    flush();
  }));

  // The server answers 200 with the standard text when the AI gave it nothing.
  it('does not pass the standard text off as an AI one', fakeAsync(() => {
    open(true);

    press();
    reply({ body: 'Text standard de la server', usedOriginalText: true });

    expect(textarea().value).toBe(standardText);
    expect(status()).toContain('Nu am primit un text nou');
    expect(badge()).toBe('');
    expect(plain(aiButton())).toBe('Scrie cu AI');
    flush();
  }));

  it('asks for a new sign-in when the session has ended', fakeAsync(() => {
    spyOn(console, 'error');
    open(true);

    press();
    answer.error({ status: 401 });
    settle();

    expect(textarea().value).toBe(standardText);
    expect(status()).toContain('Conectează-te din nou');
    flush();
  }));

  it('drops the request when the window closes', fakeAsync(() => {
    open(true);

    press();
    expect(answer.observed).toBeTrue();
    fixture.destroy();
    expect(answer.observed).toBeFalse();
    flush();
  }));

  it('takes the button away when the session ends', fakeAsync(() => {
    open(true);

    const store = TestBed.inject(MockStore);
    store.overrideSelector(selectIsAuthenticated, false);
    store.refreshState();
    settle();
    expect(aiButton()).toBeNull();
    flush();
  }));

  it('says so when the answer is empty', fakeAsync(() => {
    open(true);

    press();
    reply({ body: '  ' });

    expect(textarea().value).toBe(standardText);
    expect(status()).toContain('Nu am primit un text nou');
    flush();
  }));
});
