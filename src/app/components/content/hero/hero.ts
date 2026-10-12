import { Component, ElementRef, ViewChild, AfterViewInit, Input, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { TranslocoPipe } from '@jsverse/transloco';
import { PixelateHero } from '../pixelate-hero/pixelate-hero';

@Component({
  selector: 'app-hero',
  imports: [PixelateHero, TranslocoPipe],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements AfterViewInit {
  @ViewChild('container') containerRef!: ElementRef<HTMLElement>;
  @Input() lines: string[] = [];
  @Input() subtitle = '';
  @Input() showLogo = false;
  @Input() showPixelate = true;
  @Input() variant: 'default' | 'warm' | 'warm-top' | 'magenta' = 'default';
  @Input() compact = false;
  @Input() titleSize: 'default' | 'large' = 'default';
  @Input() topSpacing: 'default' | 'large' = 'default';
  @Input() heroHeight: 'default' | 'tight' = 'default';

  private platformId = inject(PLATFORM_ID);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.containerRef.nativeElement;
    const logo = el.querySelector('.hero-logo');
    const inners = el.querySelectorAll('.line-clip-inner');
    const sub = el.querySelector('.sub');

    if (logo) {
      gsap.fromTo(logo,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }
      );
    }

    gsap.fromTo(inners,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, ease: 'expo.out', delay: 0.2 }
    );
    if (sub) {
      gsap.fromTo(sub,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: 0.65 }
      );
    }
  }
}
