import { Component } from '@angular/core';
import { SectionHeader } from '../../content/section-header/section-header';
import { StatCard } from '../../content/stat-card/stat-card';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-formulas-section',
  imports: [SectionHeader, StatCard, SimpleItemsList],
  templateUrl: './formulas-section.html',
  styleUrl: './formulas-section.scss',
})
export class FormulasSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'Trata de personas · Violación sexual · Feminicidios:',
      formula: '(Casos en el departamento ÷ Población del departamento) × 100,000',
      description: 'El número de casos por cada 100,000 habitantes. Permite comparar departamentos con poblaciones de distinto tamaño. Sin esta normalización, Lima siempre tendría cifras absolutas más altas, ocultando realidades críticas en regiones más pequeñas.',
    },
    {
      index: '02',
      label: 'Embarazo adolescente:',
      formula: '(Nacidos vivos de madres de 10 a 19 años ÷ Mujeres de 10 a 19 años en el departamento) × 1,000',
      description: 'El número de nacidos vivos de madres adolescentes por cada 1,000 mujeres de 10 a 19 años. Refleja la frecuencia de nacidos vivos de madres adolescentes en relación con la población femenina de 10 a 19 años.',
    },
    {
      index: '03',
      label: '% del total nacional:',
      formula: '(Casos del departamento ÷ Total de casos nacionales) × 100',
      description: 'Los datos de Lima Metropolitana y Región Lima se presentan de forma unificada bajo una sola categoría: Lima. El Callao se mantiene como unidad independiente.',
    },
    {
      index: '04',
      label: 'Tasa - Comparación con Perú:',
      formula: '(Tasa departamental − Tasa nacional) ÷ Tasa nacional',
      formulaNote: {
        label: '*Tasa nacional:',
        text: 'Corresponde a la tasa calculada para todo el país utilizando los totales nacionales de casos y la población de referencia correspondiente.',
      },
    },
    {
      index: '05',
      label: 'Ranking Nacional:',
      description: 'Ordenamiento descendente por año e indicador. La posición relativa de cada unidad territorial frente al resto del país. En la vista Casos, el puesto 1 corresponde a la unidad con más casos. En la vista Tasa, el puesto 1 corresponde a la de mayor tasa.',
    },
    {
      index: '06',
      label: 'Clasificación del mapa choropleth',
      description: 'El mapa utiliza 8 colores para representar la distribución territorial de cada indicador. Se usan 3 algoritmos según el indicador:',
      highlights: [
        { label: 'División sucesiva base 2:', text: 'Genera límites dividiendo sucesivamente el valor máximo entre potencias de 2.' },
        { label: 'Clasificador Jenks (Natural Breaks):', text: 'Ordena los datos de menor a mayor y prueba todas las combinaciones posibles de puntos de corte para minimizar la varianza intra-clase.' },
        { label: 'Algoritmo Log10:', text: 'Convierte los valores al espacio logarítmico, calcula intervalos equidistantes en ese espacio.' },
      ],
    },
    {
      index: '07',
      label: 'Gráfico de comparación',
      blocks: [
        { type: 'paragraph', text: 'Como los datos presentan una alta dispersión en algunos indicadores, se necesita usar una escala logarítmica en vez de lineal.' },
        { type: 'paragraph', text: 'La manera en como generamos los ticks es llevando al campo logarítmico todos los datos, y después se procede a hallar el máximo y el mínimo. Si el valor es 0, se resta un padding al valor mínimo anterior al 0; ese sería su valor de reemplazo (para fines de visualización). Se añade un padding al máximo por fines estéticos.' },
        { type: 'paragraph', text: 'Posteriormente se generan los "ticks" a través de una fórmula lerp, donde min y max están en campo logarítmico:' },
        { type: 'formula', text: 'min + (i ÷ (número de ticks − 1)) × (max − min)' },
        { type: 'paragraph', text: 'Una vez que se generan los ticks mediante un loop, se convierte de nuevo a la escala original haciendo una operación como Math.pow(10, x). El tick con el menor valor es reemplazado por la etiqueta 0.' },
        { type: 'paragraph', text: 'Es importante considerar que los mínimos y máximos, así como los ticks, se generan con todos los valores de todos los años, de esta manera todos los ticks se mantienen estables aunque cambie el año.' },
      ],
    },
  ];
}
