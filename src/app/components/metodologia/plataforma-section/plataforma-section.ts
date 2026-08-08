import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-plataforma-section',
  imports: [SectionHeader, SimpleItemsList, TranslocoPipe],
  templateUrl: './plataforma-section.html',
  styleUrl: './plataforma-section.scss',
})
export class PlataformaSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'metodologia.plataforma.items.problema.label',
      description: 'metodologia.plataforma.items.problema.description',
    },
    {
      index: '02',
      label: 'metodologia.plataforma.items.fuentesOficiales.label',
      description: 'metodologia.plataforma.items.fuentesOficiales.description',
    },
    {
      index: '03',
      label: 'metodologia.plataforma.items.genderData.label',
      description: 'metodologia.plataforma.items.genderData.description',
    },
    {
      index: '04',
      label: 'metodologia.plataforma.items.impacto.label',
      description: 'metodologia.plataforma.items.impacto.description',
    },
  ];
}
