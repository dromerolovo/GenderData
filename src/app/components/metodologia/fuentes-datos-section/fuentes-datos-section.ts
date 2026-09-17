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
      links: [
        {
          label: 'Perú: Feminicidio y Violencia contra la Mujer, 2015 - 2024',
          href: 'https://drive.google.com/file/d/1yxvuolB8cL-GA0eWtc1XQWePzn2S41Pc/view?usp=drive_link',
        },
        {
          label: 'Anexo',
          href: 'https://docs.google.com/spreadsheets/d/1fO63yXyvdNX5T0v_0Vrp0TN9QkJDuebe/edit?usp=drive_link&ouid=102722313625221554441&rtpof=true&sd=true',
        },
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
