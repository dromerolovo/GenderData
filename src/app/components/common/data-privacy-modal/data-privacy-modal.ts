import { Component, HostListener, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TranslocoService } from '@jsverse/transloco';
import contentEs from './data-privacy-content.es.json';
import contentEn from './data-privacy-content.en.json';

interface RenderedSection {
  heading: string;
  body: SafeHtml;
}

@Component({
  selector: 'app-data-privacy-modal',
  imports: [],
  templateUrl: './data-privacy-modal.html',
  styleUrl: './data-privacy-modal.scss',
})
export class DataPrivacyModal implements OnDestroy {
  private sanitizer = inject(DomSanitizer);
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);

  readonly visible = signal(false);
  readonly title = signal('');
  readonly lastUpdated = signal('');
  readonly closeLabel = signal('');
  readonly intro = signal<SafeHtml>('');
  readonly sections = signal<RenderedSection[]>([]);

  /** The document is static, self-authored copy, so it is rendered verbatim. */
  private trust(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  open(event?: Event): void {
    event?.preventDefault();

    const content = this.transloco.getActiveLang() === 'en' ? contentEn : contentEs;
    this.title.set(content.title);
    this.lastUpdated.set(content.lastUpdated);
    this.closeLabel.set(content.close);
    this.intro.set(this.trust(content.intro));
    this.sections.set(
      content.sections.map((s) => ({ heading: s.heading, body: this.trust(s.body) })),
    );

    this.visible.set(true);
    this.lockPageScroll(true);
  }

  close(): void {
    if (!this.visible()) return;
    this.visible.set(false);
    this.lockPageScroll(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  ngOnDestroy(): void {
    this.lockPageScroll(false);
  }

  private lockPageScroll(lock: boolean): void {
    if (!isPlatformBrowser(this.platformId)) return;
    document.body.style.overflow = lock ? 'hidden' : '';
  }
}
