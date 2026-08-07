import { Component } from '@angular/core';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-aproximacion-metodologica-section',
  imports: [SectionHeader, SimpleItemsList],
  templateUrl: './aproximacion-metodologica-section.html',
  styleUrl: './aproximacion-metodologica-section.scss',
})
export class AproximacionMetodologicaSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'Recopilación',
      description: 'Identificación y descarga de la fuente oficial para cada indicador y año disponible.',
    },
    {
      index: '02',
      label: 'Estandarización',
      description: 'Limpieza, normalización y construcción de indicadores comparables entre departamentos y años.',
    },
    {
      index: '03',
      label: 'Visualización',
      description: 'Diseño de gráficos y herramientas de exploración pensadas para diversas usuarias: periodistas, activistas, docentes, funcionarias, investigadoras y ciudadanía en general.',
    },
  ];
}
