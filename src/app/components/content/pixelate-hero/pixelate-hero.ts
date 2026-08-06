import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit, PLATFORM_ID, inject } from '@angular/core';
import { NgStyle, isPlatformBrowser } from '@angular/common';

const COLS = 16;
const ROWS = 10;

interface Tile { c: number; r: number; delay: number; span: number; }

@Component({
  selector: 'app-pixelate-hero',
  imports: [NgStyle],
  templateUrl: './pixelate-hero.html',
  styleUrl: './pixelate-hero.scss',
})
export class PixelateHero implements AfterViewInit, OnDestroy {
  @ViewChild('wrap') wrapRef!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);

  cols = COLS;
  rows = ROWS;
  tiles: Tile[] = [];
  private raf = 0;

  constructor() {
    this.tiles = this.buildTiles();
  }

  private buildTiles(): Tile[] {
    const out: Tile[] = [];
    let s = 0xa5d3;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) | 0;
      return ((s >>> 0) % 10000) / 10000;
    };
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const wave = r / (ROWS - 1);
        const jitter = rnd() * 0.55;
        out.push({ c, r, delay: Math.min(0.85, wave * 0.35 + jitter), span: 0.12 });
      }
    }
    return out;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const wrap = this.wrapRef.nativeElement;
    const scroller = document.querySelector('nz-content') as HTMLElement;
    const tick = () => {
      this.raf = 0;
      const max = scroller.clientHeight * 0.7;
      const p = Math.max(0, Math.min(1, scroller.scrollTop / max));
      wrap.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => { if (!this.raf) this.raf = requestAnimationFrame(tick); };
    tick();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    (this as any)._onScroll = onScroll;
    (this as any)._scroller = scroller;
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const onScroll = (this as any)._onScroll;
    const scroller = (this as any)._scroller as HTMLElement;
    if (onScroll) {
      scroller?.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  gridStyle() {
    return {
      gridTemplateColumns: `repeat(${COLS}, 1fr)`,
      gridTemplateRows: `repeat(${ROWS}, 1fr)`,
    };
  }

  tileStyle(t: Tile) {
    return {
      backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
      backgroundPosition: `${(t.c / (COLS - 1)) * 100}% ${(t.r / (ROWS - 1)) * 100}%`,
      '--delay': t.delay.toFixed(3),
      '--span': t.span.toFixed(3),
    };
  }
}
