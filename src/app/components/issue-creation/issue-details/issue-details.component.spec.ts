import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { ngZorroIcons } from '../../../providers/ng-zorro.providers';
import { clearIssueCreationSession } from '../issue-session.util';
import { IssueDetailsComponent } from './issue-details.component';

describe('IssueDetailsComponent', () => {
  beforeEach(async () => {
    sessionStorage.setItem('civica_selected_category', JSON.stringify({ id: 'Infrastructure', name: 'Infrastructură', icon: 'tool' }));
    sessionStorage.setItem('civica_uploaded_photos', JSON.stringify([{ id: 'p1' }]));
    sessionStorage.setItem('civica_current_location', JSON.stringify({
      address: 'Strada Exemplu 1, București', coordinates: { lat: 44.4, lng: 26.1 }, district: 'Sector 2',
    }));
    sessionStorage.setItem('civica_issue_title', 'Titlul sesizării');

    await TestBed.configureTestingModule({
      imports: [IssueDetailsComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        ngZorroIcons,
      ],
    }).compileComponents();
  });

  afterEach(() => clearIssueCreationSession());

  it('says, before the press, what the AI button sends', () => {
    const fixture = TestBed.createComponent(IssueDetailsComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const button = host.querySelector<HTMLButtonElement>('.ai__btn')!;

    expect(button.disabled).toBeTrue();
    expect(host.querySelector('#' + button.getAttribute('aria-describedby'))?.textContent?.trim()).toBe(
      'Când apeși, trimitem textele, categoria și adresa problemei către Anthropic (serviciul Claude), o companie din SUA.'
    );
  });

  // The notice above names these fields and no others. If this fails, the notice has to change too.
  it('sends the three texts, the category and the address', () => {
    const fixture = TestBed.createComponent(IssueDetailsComponent);
    fixture.detectChanges();
    const texts = {
      description: 'Groapă mare în carosabil',
      desiredOutcome: 'Repararea carosabilului',
      communityImpact: 'Mașinile ocolesc groapa',
    };
    fixture.componentInstance.detailsForm.patchValue(texts);
    fixture.componentInstance.enhanceWithAI();

    const request = TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/issues/enhance-text'));
    expect(request.request.body).toEqual({
      ...texts,
      category: 'Infrastructure',
      location: 'Strada Exemplu 1, București',
    });
  });

  // The server answers 200 with the texts it was sent when the AI gave it nothing.
  it('does not call an unchanged text improved', () => {
    const fixture = TestBed.createComponent(IssueDetailsComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.detailsForm.patchValue({ description: 'Groapă mare în carosabil', desiredOutcome: 'Repararea carosabilului', communityImpact: 'Mașinile ocolesc groapa' });
    component.enhanceWithAI();

    TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/issues/enhance-text')).flush({
      enhancedDescription: 'Groapă mare în carosabil', enhancedDesiredOutcome: 'Repararea carosabilului', enhancedCommunityImpact: 'Mașinile ocolesc groapa', usedOriginalText: true,
    });

    expect(component.isAIEnhanced).toBeFalse();
    expect(component.isEnhancingAI).toBeFalse();
  });
});
