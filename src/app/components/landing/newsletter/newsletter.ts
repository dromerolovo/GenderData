import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-newsletter',
  imports: [FormsModule, TranslocoPipe],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss',
})
export class Newsletter implements AfterViewInit, OnDestroy {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);
  private triggers: ScrollTrigger[] = [];

  email = '';
  accepted = false;
  sent = false;

  get successBody(): string {
    return this.transloco.translate('home.newsletter.successBody', { email: this.email });
  }

  get valid(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }

  get canSubmit(): boolean {
    return this.valid && this.accepted;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.sectionRef.nativeElement;
    const newsletter = el.querySelector('.newsletter');
    const tween = gsap.fromTo(newsletter,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, scroller: 'nz-content' } }
    );
    if (tween.scrollTrigger) this.triggers.push(tween.scrollTrigger);
  }

  ngOnDestroy(): void {
    this.triggers.forEach((t) => t.kill());
    this.triggers = [];
  }

  submit(event: Event): void {
    event.preventDefault();
    if (!this.canSubmit) return;
    this.sent = true;
  }
}
