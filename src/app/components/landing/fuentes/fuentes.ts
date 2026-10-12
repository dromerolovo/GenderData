import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Reveal } from '../../../directives/reveal/reveal';

@Component({
  selector: 'app-fuentes',
  imports: [TranslocoPipe, Reveal],
  templateUrl: './fuentes.html',
  styleUrl: './fuentes.scss',
})
export class Fuentes {
  sources = [
    { name: 'Ministerio del Interior',                   src: '/assets/sources/MinInter.png' },
    { name: 'Ministerio de Justicia y Derechos Humanos', src: '/assets/sources/Minjusdh.png' },
    { name: 'Warmi Ñan',                                 src: '/assets/sources/Warmi.svg' },
    { name: 'Ministerio de Salud',                       src: '/assets/sources/Minsa.png' },
    { name: 'INEI',                                      src: '/assets/sources/INEI.svg' },
  ];

  groups = [0, 1];
}
