import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-comparison-section',
  imports: [CommonModule, FormsModule],
  templateUrl: './comparison-section.html',
  styleUrl: './comparison-section.scss',
})
export class ComparisonSection {
  isOpen = true;

  dataTopics = [
    { label: 'Tráfico de Personas', value: 'human-trafficking' },
    { label: 'Embarazo Adolescente', value: 'teenage-pregnancy' }
  ];

  humanTraffickingYears = [2023, 2024];
  genders = [
    { label: 'Masculino', value: 'male' },
    { label: 'Femenino', value: 'female' }
  ];
  metrics = [
    { label: 'Incidencias', value: 'incidences' },
    { label: 'Por cada 1,000 hab.', value: 'perThousand' }
  ];
  humanTraffickingAgeGroups = [
    { label: 'Todas las edades', value: 'all' },
    { label: 'Hasta 12 años', value: 'until12' },
    { label: '12-17 años', value: 'from12to17' },
    { label: '18-29 años', value: 'from18to29' },
    { label: '30-59 años', value: 'from30to59' }
  ];

  teenagePregnancyYears = [2019, 2020, 2021, 2022, 2023];
  teenagePregnancyAgeGroups = [
    { label: 'Hasta 15 años', value: 'until15' },
    { label: '16-19 años', value: 'from16to19' }
  ];

  selectedTopicA: string = '';
  selectedTopicB: string = '';

  filtersA = {
    year: '' as string | number,
    gender: '' as string,
    metric: '' as string,
    ageGroup: '' as string
  };

  filtersB = {
    year: '' as string | number,
    gender: '' as string,
    metric: '' as string,
    ageGroup: '' as string
  };

}
