import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-limitaciones-section',
  imports: [SectionHeader, SimpleItemsList, TranslocoPipe],
  templateUrl: './limitaciones-section.html',
  styleUrl: './limitaciones-section.scss',
})
export class LimitacionesSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'metodologia.limitaciones.items.cambiosFuentes.label',
      paragraphs: [
        'metodologia.limitaciones.items.cambiosFuentes.paragraph1',
        'metodologia.limitaciones.items.cambiosFuentes.paragraph2',
      ],
    },
    {
      index: '02',
      label: 'metodologia.limitaciones.items.subregistro.label',
      description: 'metodologia.limitaciones.items.subregistro.description',
    },
    {
      index: '03',
      label: 'metodologia.limitaciones.items.definicionesLima.label',
      description: 'metodologia.limitaciones.items.definicionesLima.description',
    },
    {
      index: '04',
      label: 'metodologia.limitaciones.items.actualizacionDatos.label',
      description: 'metodologia.limitaciones.items.actualizacionDatos.description',
    },
    {
      index: '05',
      label: 'metodologia.limitaciones.items.poblacionesPequenas.label',
      description: 'metodologia.limitaciones.items.poblacionesPequenas.description',
    },
  ];
}
