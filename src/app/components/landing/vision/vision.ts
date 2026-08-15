import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-vision',
  imports: [TranslocoPipe],
  templateUrl: './vision.html',
  styleUrl: './vision.scss',
})
export class Vision implements AfterViewInit, OnDestroy {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);
  private triggers: ScrollTrigger[] = [];

  get cards() {
    return [
      { num: '01', title: this.transloco.translate('home.vision.card1.title'), desc: this.transloco.translate('home.vision.card1.desc'), cls: 'c1' },
      { num: '02', title: this.transloco.translate('home.vision.card2.title'), desc: this.transloco.translate('home.vision.card2.desc'), cls: 'c2' },
      { num: '03', title: this.transloco.translate('home.vision.card3.title'), desc: this.transloco.translate('home.vision.card3.desc'), cls: 'c3' },
    ];
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.sectionRef.nativeElement;

    const tween1 = gsap.fromTo(el.querySelectorAll('.line-clip-inner'),
      { y: 72, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, scroller: 'nz-content' } }
    );

    const tween2 = gsap.fromTo(el.querySelectorAll('.v-card'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector('.vision-cards'), start: 'top 82%', once: true, scroller: 'nz-content' } }
    );

    if (tween1.scrollTrigger) this.triggers.push(tween1.scrollTrigger);
    if (tween2.scrollTrigger) this.triggers.push(tween2.scrollTrigger);
  }

  ngOnDestroy(): void {
    this.triggers.forEach((t) => t.kill());
    this.triggers = [];
  }
}
