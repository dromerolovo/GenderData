import { AfterViewInit, Directive, ElementRef, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const TEXT_TARGETS = 'h1, h2, h3, h4, p, li';
const FADE_TARGETS = '.tag-pill, img, [data-reveal]';
const TARGETS = `${TEXT_TARGETS}, ${FADE_TARGETS}`;

// Reveals a section's content when it scrolls into view: text slides up line by
// line from behind a mask; tags, images and [data-reveal] elements fade up.
// Works on a container (animates its matching descendants) or directly on a
// single matching element.
//
// SplitText rewrites an element's DOM, which would detach Angular's text bindings
// (and break language switching), so each text element is swapped for a clone
// that gets split and animated, and the original goes back once it finishes.
@Directive({
  selector: '[appReveal]',
})
export class Reveal implements AfterViewInit, OnDestroy {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private platformId = inject(PLATFORM_ID);
  private trigger?: ScrollTrigger;
  private timeline?: gsap.core.Timeline;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const host = this.host.nativeElement;
    const targets = host.matches(TARGETS)
      ? [host]
      : Array.from(host.querySelectorAll<HTMLElement>(TARGETS))
          .filter((el) => !el.parentElement?.closest(`${TEXT_TARGETS}, [data-reveal]`));
    if (!targets.length) return;

    gsap.set(targets, { autoAlpha: 0 });
    this.trigger = ScrollTrigger.create({
      trigger: host,
      scroller: 'nz-content',
      start: 'top 82%',
      once: true,
      onEnter: () => this.play(targets),
    });
  }

  ngOnDestroy(): void {
    this.trigger?.kill();
    this.timeline?.kill();
  }

  private play(targets: HTMLElement[]): void {
    this.timeline = gsap.timeline();

    targets.forEach((el, i) => {
      const at = i * 0.12;

      if (!el.matches(TEXT_TARGETS)) {
        this.timeline!.fromTo(el,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' },
          at);
        return;
      }

      // Headings already built from masked lines (.line-clip > .line-clip-inner)
      // animate those lines as they are, so their explicit line breaks hold.
      const builtLines = el.querySelectorAll<HTMLElement>('.line-clip-inner');
      if (builtLines.length) {
        gsap.set(el, { autoAlpha: 1 });
        this.timeline!.from(builtLines, { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'expo.out' }, at);
        return;
      }

      const clone = el.cloneNode(true) as HTMLElement;
      clone.style.visibility = '';
      clone.style.opacity = '';
      el.replaceWith(clone);

      const split = SplitText.create(clone, { type: 'lines', mask: 'lines' });
      this.timeline!.from(split.lines, {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.08,
        ease: 'expo.out',
        onComplete: () => {
          clone.replaceWith(el);
          gsap.set(el, { autoAlpha: 1 });
        },
      }, at);
    });
  }
}
