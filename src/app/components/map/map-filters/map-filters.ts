import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { MapState, HumanTraffickingFilter, TeenagePregnancyFilter, TeenagePregnacyAgeGroup } from '../../../services/state/map-state/map-state';

@Component({
  selector: 'app-map-filters',
  imports: [CommonModule, NzCardModule, NzButtonModule, NzRadioModule, FormsModule],
  templateUrl: './map-filters.html',
  styleUrl: './map-filters.scss',
})
export class MapFilters {
  public mapState = inject(MapState);

  availableYears = [2019, 2020, 2021, 2022, 2023];
  
  ageGroups: Array<{ value: TeenagePregnacyAgeGroup, label: string }> = [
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

  setTeenagePregnancyYear(year: number): void {
    const currentFilter = this.currentTeenagePregnancyFilter;
    if (currentFilter) {
      this.mapState.setTeenagePregnancyFilter({
        year,
        ageGroup: currentFilter.ageGroup
      });
    }
  }

  setTeenagePregnancyAgeGroup(ageGroup: TeenagePregnacyAgeGroup): void {
    const currentFilter = this.currentTeenagePregnancyFilter;
    if (currentFilter) {
      this.mapState.setTeenagePregnancyFilter({
        year: currentFilter.year,
        ageGroup
      });
    }
  }
}
