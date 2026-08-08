import { Component } from '@angular/core';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-limitaciones-section',
  imports: [SectionHeader, SimpleItemsList],
  templateUrl: './limitaciones-section.html',
  styleUrl: './limitaciones-section.scss',
})
export class LimitacionesSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'Cambios en las fuentes a lo largo del tiempo',
      paragraphs: [
        'Algunos indicadores - como Trata de personas y Feminicidios - tienen fuentes distintas según el período, lo que puede introducir variaciones metodológicas entre años. Estas discontinuidades están documentadas en cada indicador y deben tenerse en cuenta al interpretar tendencias históricas.',
        'El Programa Nacional Aurora cambió su denominación a Programa Nacional Warmi Ñan en mayo de 2025. Por ello, los datos anteriores a esa fecha fueron producidos bajo el nombre Programa Nacional Aurora, aunque en la plataforma se presenta el nombre vigente del programa.',
      ],
    },
    {
      index: '02',
      label: 'Subregistro',
      description: 'Los datos oficiales reflejan únicamente los casos denunciados o registrados por el sistema de justicia o salud. Fenómenos como la violencia sexual o la trata tienen tasas de subregistro altas y reconocidas. Los números en la plataforma representan el piso, no el techo, de la realidad.',
    },
    {
      index: '03',
      label: 'Definiciones administrativas de Lima',
      description: 'En la plataforma, la categoría Lima comprende Lima Metropolitana y las provincias del departamento de Lima. La Provincia Constitucional del Callao se presenta de manera independiente.',
    },
  ];
}
