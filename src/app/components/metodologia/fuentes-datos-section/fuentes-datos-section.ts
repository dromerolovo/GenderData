import { Component } from '@angular/core';
import { SectionHeader } from '../../content/section-header/section-header';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-fuentes-datos-section',
  imports: [SectionHeader, SimpleItemsList],
  templateUrl: './fuentes-datos-section.html',
  styleUrl: './fuentes-datos-section.scss',
})
export class FuentesDatosSection {
  items: SimpleItemsListItem[] = [
    {
      label: 'Feminicidios',
      entries: [
        {
          badge: '2023-2024',
          description: 'Comité Estadístico Interinstitucional de la Criminalidad (CEIC). PNP, Ministerio Público, INEI y MIMP. Elaboración: INEI.',
        },
        {
          badge: '2015-2022',
          description: 'MIMP – Número de casos de víctimas de feminicidio atendidas por los CEM, según grupo de edad, vínculo relacional y departamento.',
        },
      ],
    },
    {
      label: 'Embarazo Adolescente',
      entries: [
        {
          badge: '2019-2024',
          description: 'Ministerio de Salud – Sistema de Registro del Certificado del Nacido Vivo en Línea (CNV). Elaboración: INEI.',
        },
      ],
      notes: [
        'Nota: Este indicador solo considera nacidos vivos. Los embarazos que terminaron en aborto espontáneo, aborto inducido o muerte fetal no están incluidos, por lo que el número total de embarazos adolescentes es mayor al que muestra este indicador.',
        'En Gender Data, el total nacional se calcula excluyendo los registros sin departamento especificado, ya que no es posible asignarlos a un departamento.',
      ],
    },
    {
      label: 'Población de Referencia',
      paragraphs: [
        'Trata de personas, violación sexual y feminicidios: población estimada por el Instituto Nacional de Estadística e Informática (INEI).',
        'Embarazo adolescente: Los denominadores poblacionales —mujeres de 10-14 y de 15-19 años por departamento— provienen de estimaciones distritales del Ministerio de Salud, elaboradas a partir de distintas ediciones de los boletines demográficos del INEI. Esto puede generar variaciones interanuales en la población utilizada como base de cálculo que no necesariamente reflejan cambios demográficos reales, especialmente en los años de transición entre una edición y otra. Por ello, se recomienda interpretar con cautela los cambios año a año en las tasas departamentales.',
        'Fuente: Ministerio de Salud – Oficina General de Tecnologías de la Información, con base en información del INEI —Censo Nacional 2017 y boletines demográficos.',
      ],
    },
  ];
}
