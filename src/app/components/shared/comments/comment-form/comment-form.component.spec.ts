import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ngZorroIcons } from '../../../../providers/ng-zorro.providers';
import { CommentFormComponent } from './comment-form.component';

const NOTICE =
  'Comentariul apare public, cu numele tău. Textul este verificat automat de OpenAI, o companie din SUA.';

describe('CommentFormComponent', () => {
  let fixture: ComponentFixture<CommentFormComponent>;
  let host: HTMLElement;

  const notice = () => host.querySelector('.notice')?.textContent?.trim();

  const type = (text: string) => {
    const field = host.querySelector('textarea')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentFormComponent],
      providers: [ngZorroIcons],
    }).compileComponents();
    fixture = TestBed.createComponent(CommentFormComponent);
    host = fixture.nativeElement;
  });

  it('says who sees and checks the comment once something is written', () => {
    fixture.detectChanges();
    expect(notice()).toBeUndefined();

    type('   ');
    expect(notice()).toBeUndefined();

    type('Și pe strada mea este la fel.');
    expect(notice()).toBe(NOTICE);
  });

  it('says it from the start when a comment is edited', () => {
    fixture.componentRef.setInput('isEdit', true);
    fixture.componentRef.setInput('initialContent', 'Textul de dinainte');
    fixture.detectChanges();

    expect(notice()).toBe(NOTICE);
  });
});
