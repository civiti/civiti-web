import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';
import { PrivacyPolicyComponent } from './privacy-policy.component';

describe('PrivacyPolicyComponent', () => {
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PrivacyPolicyComponent],
      providers: [provideRouter([]), provideNzIconsTesting()],
    });
    const fixture = TestBed.createComponent(PrivacyPolicyComponent);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  it('has no gap left to fill in, such as [NUMELE]', () => {
    expect(page.textContent).not.toMatch(/\[[A-ZĂÂÎȘȚ]{2}/);
  });

  it('leads from every line of the contents to its section', () => {
    const links = Array.from(page.querySelectorAll<HTMLAnchorElement>('.legal-toc a'));
    const targets = links.map((link) => link.getAttribute('href')!.split('#')[1]);
    const sections = Array.from(page.querySelectorAll('h2')).map((heading) => heading.id);
    expect(targets.length).toBeGreaterThan(0);
    expect(targets).toEqual(sections);
  });
});
