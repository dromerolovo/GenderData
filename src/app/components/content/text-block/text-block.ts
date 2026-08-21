import { AfterViewInit, Component, ElementRef, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';

@Component({
  selector: 'app-text-block',
  imports: [],
  templateUrl: './text-block.html',
  styleUrl: './text-block.scss',
})
export class TextBlock implements AfterViewInit {
  @ViewChild('container') containerRef!: ElementRef<HTMLElement>;

  private platformId = inject(PLATFORM_ID);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    gsap.fromTo(this.containerRef.nativeElement,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }
    );
  }
}
