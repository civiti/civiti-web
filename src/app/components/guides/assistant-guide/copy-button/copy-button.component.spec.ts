import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';
import { CopyButtonComponent } from './copy-button.component';

describe('CopyButtonComponent', () => {
  let fixture: ComponentFixture<CopyButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CopyButtonComponent], providers: [provideNzIconsTesting()] });
    fixture = TestBed.createComponent(CopyButtonComponent);
    fixture.componentRef.setInput('text', 'Configurează Civiti pentru mine.');
    fixture.componentRef.setInput('label', 'Conectează-ți asistentul');
    fixture.componentRef.setInput('copiedLabel', 'Lipește-l în asistent');
    fixture.detectChanges();
  });

  const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  it('copies the text and turns its label into the next step', async () => {
    const write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    expect(button().textContent).toContain('Conectează-ți asistentul');

    button().click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(write).toHaveBeenCalledOnceWith('Configurează Civiti pentru mine.');
    expect(button().textContent).toContain('Lipește-l în asistent');
  });

  // The fallback for in-app browsers that refuse the async API.
  it('keeps its label when nothing could be copied', async () => {
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('denied'));
    spyOn(document, 'execCommand').and.returnValue(false);

    button().click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(button().textContent).toContain('Conectează-ți asistentul');
  });
});
