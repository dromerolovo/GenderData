import { Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { MapState } from '../../../services/state/map-state/map-state';
import { Gender, Metric, HumanTraffickingAgeGroup, HumanTraffickingYear, TeenagePregnancyAgeGroup, TeenagePregnancyYear } from '../../../types/GeneralTypes';
import { HumanTraffickingFilter, TeenagePregnancyFilter } from '../../../types/FilterTypes';

@Component({
  selector: 'app-map-filters',
  imports: [CommonModule, NzCardModule, NzButtonModule, NzIconModule, NzRadioModule, FormsModule],
  templateUrl: './map-filters.html',
  styleUrl: './map-filters.scss',
})
export class MapFilters implements OnInit {
  private static readonly COLLAPSE_BREAKPOINT = 1400;
  public mapState = inject(MapState);
  filtersVisible = window.innerWidth >= MapFilters.COLLAPSE_BREAKPOINT;

  ngOnInit(): void {
    this.filtersVisible = window.innerWidth >= MapFilters.COLLAPSE_BREAKPOINT;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.filtersVisible = window.innerWidth >= MapFilters.COLLAPSE_BREAKPOINT;
  }

  humanTraffickingYears: HumanTraffickingYear[] = [2023, 2024];
  
  genders: Array<{ value: Gender, label: string }> = [
    { value: 'male', label: 'Masculino' },
    { value: 'female', label: 'Femenino' }
  ];

  metrics: Array<{ value: Metric, label: string }> = [
    { value: 'incidences', label: 'Incidencias' },
    { value: 'perThousand', label: 'Por cada 1,000 hab.' }
  ];

  humanTraffickingAgeGroups: Array<{ value: HumanTraffickingAgeGroup, label: string }> = [
    { value: 'all', label: 'Todas las edades' },
    { value: 'until12', label: 'Hasta 12 años' },
    { value: 'from12to17', label: '12-17 años' },
    { value: 'from18to29', label: '18-29 años' },
    { value: 'from30to59', label: '30-59 años' }
  ];

  teenagePregnancyYears: TeenagePregnancyYear[] = [2019, 2020, 2021, 2022, 2023];
  
  teenagePregnancyAgeGroups: Array<{ value: TeenagePregnancyAgeGroup, label: string }> = [
    { value: 'until15', label: 'Hasta 15 años' },
    { value: 'from16to19', label: '16-19 años' }
  ];

  get isHumanTrafficking(): boolean {
    return this.mapState.mapState$().activeDataTopic === 'human-trafficking';
  }

  get isTeenagePregnancy(): boolean {
    return this.mapState.mapState$().activeDataTopic === 'teenage-pregnancy';
  }

  get currentHumanTraffickingFilter(): HumanTraffickingFilter {
    return this.mapState.mapState$().humanTraffickingFilter;
  }

  get currentTeenagePregnancyFilter(): TeenagePregnancyFilter | undefined {
    return this.mapState.mapState$().teenagePregnancyFilter;
  }

  setHumanTraffickingFilter(filter: HumanTraffickingFilter): void {
    this.mapState.setHumanTraffickingFilter(filter);
  }

  setHumanTraffickingYear(year: HumanTraffickingYear): void {
    const currentFilter = this.currentHumanTraffickingFilter;
    this.mapState.setHumanTraffickingFilter({
      ...currentFilter,
      year
    });
  }

  setHumanTraffickingGender(gender: Gender): void {
    const currentFilter = this.currentHumanTraffickingFilter;
    this.mapState.setHumanTraffickingFilter({
      ...currentFilter,
      gender
    });
  }

  setHumanTraffickingMetric(metric: Metric): void {
    const currentFilter = this.currentHumanTraffickingFilter;
    this.mapState.setHumanTraffickingFilter({
      ...currentFilter,
      metric
    });
  }

  setHumanTraffickingAgeGroup(ageGroup: HumanTraffickingAgeGroup): void {
    const currentFilter = this.currentHumanTraffickingFilter;
    this.mapState.setHumanTraffickingFilter({
      ...currentFilter,
      ageGroup
    });
  }

  setTeenagePregnancyYear(year: TeenagePregnancyYear): void {
    const currentFilter = this.currentTeenagePregnancyFilter;
    if (currentFilter) {
      this.mapState.setTeenagePregnancyFilter({
        year,
        ageGroup: currentFilter.ageGroup
      });
    }
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
  }

  setTeenagePregnancyAgeGroup(ageGroup: TeenagePregnancyAgeGroup): void {
    const currentFilter = this.currentTeenagePregnancyFilter;
    if (currentFilter) {
      this.mapState.setTeenagePregnancyFilter({
        year: currentFilter.year,
        ageGroup
      });
    }
  }
}
