import { Component, ElementRef, ViewChild } from '@angular/core';
import { NgStyle } from '@angular/common';
import { GenderSwitcher } from '../gender-switcher/gender-switcher';
import { DEPTS, PINK_RAMP, seededVal, bucket } from '../lib/depts';

interface HoverInfo { x: number; y: number; name: string; value: number; }

const NAV = [
  { id: 'home',    label: 'Home',            icon: 'Home' },
  { id: 'indic',   label: 'Indicadores',     icon: 'Indicadores', on: true },
  { id: 'perfil',  label: 'Perfil Regional', icon: 'PerfilRegional' },
  { id: 'compare', label: 'Comparativo',     icon: 'Comparacion' },
  { id: 'metodo',  label: 'Metodología',     icon: 'Metodologia' },
];

@Component({
  selector: 'app-product-shot',
  imports: [NgStyle, GenderSwitcher],
  templateUrl: './product-shot.html',
  styleUrl: './product-shot.scss',
})
export class ProductShot {
  @ViewChild('stage') stageRef!: ElementRef<HTMLDivElement>;

  indicador = 'Trata de Personas';
  hover: HoverInfo | null = null;
  selectedGender: 'hombre' | 'mujer' = 'mujer';

  nav = NAV;
  depts = DEPTS;

  deptColor(d: typeof DEPTS[0]): string {
    return PINK_RAMP[bucket(seededVal(d.id, this.indicador, 2024))];
  }

  onMouseEnter(event: MouseEvent, d: typeof DEPTS[0]): void {
    const stage = this.stageRef?.nativeElement;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const ptsRect = (event.currentTarget as SVGElement).getBoundingClientRect();
    const v = seededVal(d.id, this.indicador, 2024);
    this.hover = {
      x: ((ptsRect.left + ptsRect.width / 2) - rect.left) / rect.width * 100,
      y: (ptsRect.top - rect.top) / rect.height * 100,
      name: d.name,
      value: Math.round(v * 320),
    };
  }

  onMouseLeave(): void {
    this.hover = null;
  }

  navIcon(icon: string, on: boolean): string {
    return `/assets/icons/${icon}_${on ? 'Selected' : 'Default'}.svg`;
  }

  onGenderChange(gender: string): void {
    if (gender === 'hombre' || gender === 'mujer') {
      this.selectedGender = gender;
    }
  }

  tooltipStyle() {
    if (!this.hover) return {};
    return { left: `${this.hover.x}%`, top: `${this.hover.y}%` };
  }
}
