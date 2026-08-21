import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TranslocoPipe } from '@jsverse/transloco';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-unete',
  imports: [TranslocoPipe],
  templateUrl: './unete.html',
  styleUrl: './unete.scss',
})
export class Unete implements AfterViewInit, OnDestroy {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;
  private platformId = inject(PLATFORM_ID);
  private triggers: ScrollTrigger[] = [];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.sectionRef.nativeElement;
    const tween = gsap.fromTo(el.querySelectorAll('.line-clip-inner'),
      { y: 72, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, scroller: 'nz-content' } }
    );
    if (tween.scrollTrigger) this.triggers.push(tween.scrollTrigger);
  }

  ngOnDestroy(): void {
    this.triggers.forEach((t) => t.kill());
    this.triggers = [];
  }
}
