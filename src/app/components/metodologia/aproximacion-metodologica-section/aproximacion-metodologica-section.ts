import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-aproximacion-metodologica-section',
  imports: [SectionHeader, SimpleItemsList, TranslocoPipe],
  templateUrl: './aproximacion-metodologica-section.html',
  styleUrl: './aproximacion-metodologica-section.scss',
})
export class AproximacionMetodologicaSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'metodologia.aproximacion.items.recopilacion.label',
      description: 'metodologia.aproximacion.items.recopilacion.description',
    },
    {
      index: '02',
      label: 'metodologia.aproximacion.items.estandarizacion.label',
      description: 'metodologia.aproximacion.items.estandarizacion.description',
    },
    {
      index: '03',
      label: 'metodologia.aproximacion.items.visualizacion.label',
      description: 'metodologia.aproximacion.items.visualizacion.description',
    },
  ];
}
