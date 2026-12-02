import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

/**
 * Copies a fixed text and says so, visually and to screen readers. Once copied,
 * the label turns into the next step ("paste it in…") and stays that way: the
 * instruction is still true after the button is pressed. The clipboard is only
 * touched from the click handler, so the component is safe to prerender.
 */
@Component({
  selector: 'app-copy-button',
  standalone: true,
  imports: [NzIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="c-btn" [class]="tone()" (click)="copy()">
      <span nz-icon [nzType]="copied() ? 'check' : 'copy'" nzTheme="outline" aria-hidden="true"></span>
      <span>{{ copied() ? copiedLabel() : label() }}</span>
    </button>
    <span class="c-sr-only" aria-live="polite">{{ copied() ? 'Text copiat în clipboard. ' + copiedLabel() : '' }}</span>
  `,
  styles: `
    :host { display: inline-flex; }
    button { white-space: nowrap; }
  `,
})
export class CopyButtonComponent {
  private readonly document = inject(DOCUMENT);

  readonly text = input.required<string>();
  readonly label = input('Copiază');
  /** What the button says once the text is on the clipboard. */
  readonly copiedLabel = input('Copiat');
  /** Extra `c-btn` modifiers, e.g. `c-btn--signal c-btn--lg`. */
  readonly tone = input('');

  readonly copied = signal(false);

  async copy(): Promise<void> {
    if (await this.write(this.text())) {
      this.copied.set(true);
    }
  }

  private async write(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return this.writeWithSelection(text);
    }
  }

  /** The async API is missing on plain http and refused in some in-app browsers. */
  private writeWithSelection(text: string): boolean {
    const area = this.document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'c-sr-only';
    this.document.body.appendChild(area);
    area.select();
    const ok = this.document.execCommand('copy');
    area.remove();
    return ok;
  }
}
