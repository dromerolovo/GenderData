import { Component } from '@angular/core';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-plataforma-section',
  imports: [SectionHeader, SimpleItemsList],
  templateUrl: './plataforma-section.html',
  styleUrl: './plataforma-section.scss',
})
export class PlataformaSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'El Problema',
      description: 'Datos en PDFs, informes técnicos y portales institucionales: fragmentados, con formatos distintos y difíciles de comparar.',
    },
    {
      index: '02',
      label: 'Fuentes Oficiales',
      description: 'INEI, MIMP, MINSA, PNP, MP, Programa Nacional Warmi Ñan.',
    },
    {
      index: '03',
      label: 'Gender Data',
      description: 'Datos oficiales transformados en visualizaciones accesibles y comparables por departamento y año.',
    },
    {
      index: '04',
      label: 'Impacto',
      description: 'Periodistas, Activistas, Funcionarias, Investigadoras y otros.',
    },
  ];
}
