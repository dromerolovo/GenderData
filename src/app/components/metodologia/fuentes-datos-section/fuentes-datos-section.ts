import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-fuentes-datos-section',
  imports: [SectionHeader, SimpleItemsList, TranslocoPipe],
  templateUrl: './fuentes-datos-section.html',
  styleUrl: './fuentes-datos-section.scss',
})
export class FuentesDatosSection {
  items: SimpleItemsListItem[] = [
    {
      label: 'metodologia.fuentesDatos.items.trataPersonas.label',
      entries: [
        {
          badge: '2022-2024',
          description: 'metodologia.fuentesDatos.items.trataPersonas.entry1Description',
        },
        {
          badge: '2019-2021',
          description: 'metodologia.fuentesDatos.items.trataPersonas.entry2Description',
        },
      ],
    },
    {
      label: 'metodologia.fuentesDatos.items.violacionSexual.label',
      entries: [
        {
          badge: '2019-2024',
          description: 'metodologia.fuentesDatos.items.violacionSexual.entry1Description',
        },
      ],
    },
    {
      label: 'metodologia.fuentesDatos.items.feminicidios.label',
      entries: [
        {
          badge: '2023-2024',
          description: 'metodologia.fuentesDatos.items.feminicidios.entry1Description',
        },
        {
          badge: '2015-2022',
          description: 'metodologia.fuentesDatos.items.feminicidios.entry2Description',
        },
      ],
      notes: [
        'metodologia.fuentesDatos.items.feminicidios.note1',
      ],
    },
    {
      label: 'metodologia.fuentesDatos.items.embarazoAdolescente.label',
      entries: [
        {
          badge: '2019-2025',
          description: 'metodologia.fuentesDatos.items.embarazoAdolescente.entry1Description',
        },
      ],
      notes: [
        'metodologia.fuentesDatos.items.embarazoAdolescente.note1',
        'metodologia.fuentesDatos.items.embarazoAdolescente.note2',
      ],
    },
    {
      label: 'metodologia.fuentesDatos.items.poblacionReferencia.label',
      paragraphs: [
        'metodologia.fuentesDatos.items.poblacionReferencia.paragraph1',
        'metodologia.fuentesDatos.items.poblacionReferencia.paragraph2',
        'metodologia.fuentesDatos.items.poblacionReferencia.paragraph3',
        'metodologia.fuentesDatos.items.poblacionReferencia.paragraph4',
      ],
    },
  ];
}
