import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { gsap } from 'gsap';
import { PixelateHero } from '../pixelate-hero/pixelate-hero';

@Component({
  selector: 'app-hero',
  imports: [PixelateHero],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements AfterViewInit {
  @ViewChild('container') containerRef!: ElementRef<HTMLElement>;

  lines = [
    'Visibilizamos la desigualdad de género',
    'con datos para transformarla.',
  ];

  ngAfterViewInit(): void {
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
