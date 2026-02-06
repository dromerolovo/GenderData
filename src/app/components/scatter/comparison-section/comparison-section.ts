import { Component, HostListener, inject, OnInit, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { ComparisonDropdown } from '../comparison-dropdown/comparison-dropdown';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';
import {
  GENDERS,
  METRICS,
  HUMAN_TRAFFICKING_AGE_GROUPS,
  HUMAN_TRAFFICKING_YEARS,
  TEENAGE_PREGNANCY_AGE_GROUPS,
  TEENAGE_PREGNANCY_YEARS,
  DataTopic
} from '../../../types/GeneralTypes';
import { YearsFilter } from '../years-filter/years-filter';
import { DepartmentsFilter } from "../departments-filter/departments-filter";

interface FilterConfig {
  key: string;
  label: string;
  options: Array<{ label: string, value: string | number }>;
}

type TopicFiltersConfig = {
  [key in DataTopic | ""]: FilterConfig[];
};

@Component({
  selector: 'app-comparison-section',
  imports: [CommonModule, FormsModule, NzIconModule, ComparisonDropdown, YearsFilter, DepartmentsFilter, DepartmentsFilter],
  templateUrl: './comparison-section.html',
  styleUrl: './comparison-section.scss',
})
export class ComparisonSection implements OnInit {
  private static readonly COLLAPSE_BREAKPOINT = 1400;
  sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
  sectionVisibleChange = output<boolean>();
  cardACollapsed = false;
  cardBCollapsed = false;
  private scatterState = inject(ScatterState);
  private selectedYear = signal<number>(2023);
  selectedTopicA = signal<DataTopic | "">("");
  selectedTopicB = signal<DataTopic | "">("");

  readonly availableYearsList = [2019, 2020, 2021, 2022, 2023, 2024, 2025];

  ngOnInit(): void {
    this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  toggleSection(): void {
    this.sectionVisible = !this.sectionVisible;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  constructor() {
    const defaults = this.scatterState.comparison();
    this.selectedTopicA.set(defaults.varA.topic);
    this.selectedTopicB.set(defaults.varB.topic);
    this.filtersA = { ...defaults.varA.filters };
    this.filtersB = { ...defaults.varB.filters };
    this.selectedYear.set(defaults.varA.filters['year']);
  }

  availableTopics = computed(() => {
    const year = this.selectedYear();
    const selectedTopicA = this.selectedTopicA();
    const selectedTopicB = this.selectedTopicB();
    
    const availableTopics = []

    if(HUMAN_TRAFFICKING_YEARS.includes(year as any)) {
      availableTopics.push({ label: 'Tráfico de Personas', value: 'human-trafficking' as DataTopic });
    }

    if(TEENAGE_PREGNANCY_YEARS.includes(year as any)) {
      availableTopics.push({ label: 'Embarazo Adolescente', value: 'teenage-pregnancy' as DataTopic });
    }

    return availableTopics;
    
  })  


  dataTopics = [
    { label: 'Tráfico de Personas', value: 'human-trafficking' as DataTopic },
    { label: 'Embarazo Adolescente', value: 'teenage-pregnancy' as DataTopic }
  ];

  topicFilters: TopicFiltersConfig = {
    "": [],
    'human-trafficking': [
      { 
        key: 'gender', 
        label: 'Género', 
        options: [
          { label: 'Masculino', value: 'male' },
          { label: 'Femenino', value: 'female' }
        ]
      },
      { 
        key: 'metric', 
        label: 'Métrica', 
        options: [
          { label: 'Incidencias', value: 'incidences' },
          { label: 'Por cada 1,000 hab.', value: 'perThousand' }
        ]
      },
      { 
        key: 'ageGroup', 
        label: 'Grupo de Edad', 
        options: [
          { label: 'Todas las edades', value: 'all' },
          { label: 'Hasta 12 años', value: 'until12' },
          { label: '12-17 años', value: 'from12to17' },
          { label: '18-29 años', value: 'from18to29' },
          { label: '30-59 años', value: 'from30to59' }
        ]
      }
    ],
    'teenage-pregnancy': [
      { 
        key: 'ageGroup', 
        label: 'Grupo de Edad', 
        options: [
          { label: 'Hasta 15 años', value: 'until15' },
          { label: '16-19 años', value: 'from16to19' }
        ]
      }
    ]
  };



  filtersA: Record<string, any> = {};
  filtersB: Record<string, any> = {};

  onTopicAChange(dataTopic: DataTopic | '') {
    this.selectedTopicA.set(dataTopic);
    this.filtersA = {};
  }

  onTopicBChange(dataTopic: DataTopic | '') {
    this.selectedTopicB.set(dataTopic);
    this.filtersB = {};
  }

  onFilterChange(variable: 'A' | 'B', key: string, value: any) {
    if (variable === 'A') {
      this.filtersA[key] = value;
    } else {
      this.filtersB[key] = value;
    }
  }

  processFilters() {
    this.scatterState.updateComparison(
      this.selectedTopicA() || null,
      {...this.filtersA, year: this.selectedYear()},
      this.selectedTopicB() || null,
      {...this.filtersB, year: this.selectedYear()}
    );
  }


  onYearChange(number: number) {
    this.selectedYear.set(number);
    this.filtersA = {};
    this.filtersB = {};
    this.selectedTopicA.set('');
    this.selectedTopicB.set('');
  }

}
