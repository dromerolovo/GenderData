import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Inertial (Lenis) scrolling for the nz-content scroller, driven by GSAP's ticker
// so ScrollTrigger animations stay in sync with the smoothed position.
@Injectable({
  providedIn: 'root',
})
export class SmoothScroll {
  private platformId = inject(PLATFORM_ID);
  private lenis: Lenis | null = null;
  private tick = (time: number) => this.lenis?.raf(time * 1000);

  enable(wrapper: HTMLElement, content: HTMLElement): void {
    if (!isPlatformBrowser(this.platformId) || this.lenis) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.lenis = new Lenis({
      wrapper,
      content,
      lerp: 0.08,
      smoothWheel: true,
      allowNestedScroll: true,
      autoRaf: false,
    });
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(this.tick);
    gsap.ticker.lagSmoothing(0);
  }

  disable(): void {
    if (!this.lenis) return;
    gsap.ticker.remove(this.tick);
    this.lenis.destroy();
    this.lenis = null;
  }

  scrollToElement(element: HTMLElement): void {
    if (this.lenis) {
      this.lenis.scrollTo(element);
    } else {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToTop(scroller: Element | null): void {
    if (this.lenis) {
      this.lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      scroller?.scrollTo({ top: 0 });
    }
  }
}
