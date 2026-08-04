import { Component, ElementRef, ViewChild, AfterViewInit, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { PixelateHero } from '../pixelate-hero/pixelate-hero';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-hero',
  imports: [PixelateHero, TranslocoPipe],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements AfterViewInit {
  @ViewChild('container') containerRef!: ElementRef<HTMLElement>;
  private transloco = inject(TranslocoService);
  private platformId = inject(PLATFORM_ID);

  get lines(): string[] {
    return [
      this.transloco.translate('home.hero.line1'),
      this.transloco.translate('home.hero.line2'),
    ];
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const el = this.containerRef.nativeElement;
    const inners = el.querySelectorAll('.line-clip-inner');
    const sub = el.querySelector('.sub');

    gsap.fromTo(inners,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, ease: 'expo.out', delay: 0.2 }
    );
    gsap.fromTo(sub,
      { y: 32, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: 0.65 }
    );
  }
}
