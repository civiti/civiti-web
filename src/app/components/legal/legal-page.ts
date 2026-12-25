import { inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Base of the legal pages: the table-of-contents jump they share. */
export abstract class LegalPage {
  private readonly document = inject(DOCUMENT);

  /**
   * Jump to a section in place, without a router navigation. Modified clicks
   * (new tab, etc.) keep the default: the `href` is a deep link that the
   * router scrolls to (`anchorScrolling` in app.config.ts).
   */
  scrollToSection(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = this.document.getElementById(id);
    if (!target) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView({ block: 'start' });
    target.focus({ preventScroll: true });
  }
}
