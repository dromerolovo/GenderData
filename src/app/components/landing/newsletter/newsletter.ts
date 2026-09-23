import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NewsletterService } from '../../../services/newsletter/newsletter.service';
import { DataPrivacyModal } from '../../common/data-privacy-modal/data-privacy-modal';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-newsletter',
  imports: [FormsModule, TranslocoPipe, DataPrivacyModal],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss',
})
export class Newsletter implements AfterViewInit, OnDestroy {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);
  private message = inject(NzMessageService);
  private newsletterService = inject(NewsletterService);
  private triggers: ScrollTrigger[] = [];

  email = '';
  accepted = false;
  submitting = false;

  get valid(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }

  get canSubmit(): boolean {
    return this.valid && this.accepted && !this.submitting;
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

    this.submitting = true;
    this.newsletterService.subscribe(this.email).subscribe({
      next: () => {
        this.submitting = false;
        this.message.success(
          this.transloco.translate('home.newsletter.successBody', { email: this.email }),
        );
        this.email = '';
        this.accepted = false;
      },
      error: () => {
        this.submitting = false;
        this.message.error(this.transloco.translate('home.newsletter.error'));
      },
    });
  }
}
