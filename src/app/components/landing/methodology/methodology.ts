import { Component, ElementRef, ViewChild, AfterViewInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe } from '@jsverse/transloco';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-methodology',
  imports: [TranslocoPipe],
  templateUrl: './methodology.html',
  styleUrl: './methodology.scss',
})
export class Methodology implements AfterViewInit {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private platformId = inject(PLATFORM_ID);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.sectionRef.nativeElement;

    el.querySelectorAll('.feature').forEach((feature, i) => {
      gsap.fromTo(feature,
        { opacity: 0, y: 48 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: feature, start: 'top 82%', once: true, scroller: 'nz-content' },
          delay: i * 0.1 }
      );
    });

    gsap.fromTo(el.querySelectorAll('.line-clip-inner'),
      { y: 72, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 80%', once: true, scroller: 'nz-content' } }
    );
  }
}
