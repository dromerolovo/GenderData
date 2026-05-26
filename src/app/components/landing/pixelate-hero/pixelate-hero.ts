import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { NgStyle } from '@angular/common';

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
    const wrap = this.wrapRef.nativeElement;
    const tick = () => {
      this.raf = 0;
      const max = window.innerHeight * 0.7;
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      wrap.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => { if (!this.raf) this.raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    (this as any)._onScroll = onScroll;
  }

  ngOnDestroy(): void {
    const onScroll = (this as any)._onScroll;
    if (onScroll) {
      window.removeEventListener('scroll', onScroll);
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
