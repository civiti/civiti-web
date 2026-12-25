import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';
import {
  selectAuthError,
  selectAuthLoading,
  selectEmailConfirmationPending,
  selectIsAuthenticated,
  selectPendingEmail,
} from '../../../store/auth/auth.selectors';
import { UserRegistrationComponent } from './user-registration.component';

describe('UserRegistrationComponent consent', () => {
  let fixture: ComponentFixture<UserRegistrationComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UserRegistrationComponent],
      providers: [
        provideRouter([]),
        provideNzIconsTesting(),
        provideMockStore({
          selectors: [
            { selector: selectAuthLoading, value: false },
            { selector: selectAuthError, value: null },
            { selector: selectIsAuthenticated, value: false },
            { selector: selectEmailConfirmationPending, value: false },
            { selector: selectPendingEmail, value: null },
          ],
        }),
      ],
    });
    fixture = TestBed.createComponent(UserRegistrationComponent);
    fixture.componentInstance.currentStep = 2;
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  for (const [path, control] of [['/terms', 'agreeToTerms'], ['/privacy', 'agreeToPrivacy']]) {
    it(`opens ${path} in a new tab without ticking its box`, () => {
      const link = page.querySelector<HTMLAnchorElement>(`.consent a[href="${path}"]`)!;
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener');

      // nz-checkbox cancels every click that reaches its label, so the link works only if none does.
      const onLabelClick = jasmine.createSpy();
      link.closest('label')!.addEventListener('click', onLabelClick);
      link.addEventListener('click', (event) => {
        expect(event.defaultPrevented).toBeFalse();
        event.preventDefault(); // keeps the test browser from opening the page
      });
      link.click();

      expect(onLabelClick).not.toHaveBeenCalled();
      expect(fixture.componentInstance.registrationForm.get(control)!.value).toBeFalse();
    });

    it(`requires the box next to ${path}, and ticks it from its label`, () => {
      const box = fixture.componentInstance.registrationForm.get(control)!;
      expect(box.valid).toBeFalse();

      page.querySelector<HTMLElement>(`.consent label:has(a[href="${path}"])`)!.click();

      expect(box.value).toBeTrue();
      expect(box.valid).toBeTrue();
    });
  }
});
