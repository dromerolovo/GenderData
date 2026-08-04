import { Component, ElementRef, ViewChild, AfterViewInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe } from '@jsverse/transloco';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-statement',
  imports: [TranslocoPipe],
  templateUrl: './statement.html',
  styleUrl: './statement.scss',
})
export class Statement implements AfterViewInit {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private platformId = inject(PLATFORM_ID);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.sectionRef.nativeElement;
    const inners = el.querySelectorAll('.line-clip-inner');
    const right = el.querySelector('.right');

    gsap.fromTo(inners,
      { y: 72, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, scroller: 'nz-content' } }
    );
    gsap.fromTo(right,
      { y: 32, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.3,
        scrollTrigger: { trigger: el, start: 'top 78%', once: true, scroller: 'nz-content' } }
    );
  }
}
