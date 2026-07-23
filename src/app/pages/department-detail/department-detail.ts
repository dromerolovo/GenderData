import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';
import { ContextDataRegionalArea } from '../../components/context-data-regional/context-data-regional-area/context-data-regional-area';
import { TOPICS, TopicKey, getEffectiveOptions } from '../../core/ssot/topics';
import { FilterDescriptor } from '../../types/FilterTypes';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-department-detail',
  imports: [MapComponent, FormsModule, NzRadioModule, NzSelectModule, ContextDataRegionalArea, TranslocoPipe],
  templateUrl: './department-detail.html',
  styleUrls: ['./department-detail.scss'],
})
export class DepartmentDetail implements OnInit {
  private mapState = inject(MapState);

  selectedDepartment = '';
  departmentSelectOpen = false;
  selectedMetric: 'cases' | 'rate' = 'cases';
  isTransitioning = false;

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.closeDepartmentDropdown();
  }

  @HostListener('document:wheel', ['$event'])
  onDocumentWheel(event: Event): void {
    if (this.isEventInsideDropdown(event)) {
      return;
    }
    this.closeDepartmentDropdown();
  }

  @HostListener('document:touchmove', ['$event'])
  onDocumentTouchMove(event: Event): void {
    if (this.isEventInsideDropdown(event)) {
      return;
    }
    this.closeDepartmentDropdown();
  }

  private isEventInsideDropdown(event: Event): boolean {
    const target = event.target;
    if (!(target instanceof Element)) {
      return false;
    }
    return !!target.closest('.ant-select-dropdown');
  }

  get hasSelectedDepartment(): boolean {
    return this.selectedDepartment !== '';
  }

  readonly departments: { label: string; value: string }[] = [
    'Amazonas',
    'Áncash',
    'Apurímac',
    'Arequipa',
    'Ayacucho',
    'Cajamarca',
    'Cusco',
    'Huancavelica',
    'Huánuco',
    'Ica',
    'Junín',
    'La Libertad',
    'Lambayeque',
    'Lima',
    'Loreto',
    'Madre de Dios',
    'Moquegua',
    'Pasco',
    'Piura',
    'Puno',
    'San Martín',
    'Tacna',
    'Tumbes',
    'Ucayali',
  ].map(name => ({ label: name, value: name })).concat([{ label: 'Callao', value: 'Prov. Const. del Callao' }])
   .sort((a, b) => a.label.localeCompare(b.label, 'es'));

  ngOnInit(): void {
    const existing = this.mapState.getSelectedDepartment();
    this.selectedDepartment = existing ?? '';
    this.applyDefaultAgeGroupToRegionalTopics();
    if (existing) {
      this.applyMetricToRegionalTopics(this.selectedMetric);
    } else {
      this.mapState.setSelectedDepartment(null);
    }
  }

  onDepartmentChange(department: string): void {
    this.isTransitioning = true;
    this.selectedDepartment = department;
    this.closeDepartmentDropdown();
    this.mapState.setSelectedDepartment(department);
    this.applyDefaultYearToRegionalTopics();
    this.applyDefaultAgeGroupToRegionalTopics();
    this.applyMetricToRegionalTopics(this.selectedMetric);
  }

  closeDepartmentDropdown(): void {
    this.departmentSelectOpen = false;
  }

  onMetricChange(metric: 'cases' | 'rate'): void {
    this.selectedMetric = metric;
    this.applyMetricToRegionalTopics(metric);
  }

  private applyMetricToRegionalTopics(metric: 'cases' | 'rate'): void {
    const regionalTopics = (Object.keys(TOPICS) as TopicKey[]).filter(topic => topic !== 'population');

    for (const topic of regionalTopics) {
      const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
      const metricFilter = filters['metric'];

      if (!metricFilter) {
        continue;
      }

      let metricValue: string;
      if (metric === 'cases') {
        metricValue = 'incidences';
      } else {
        const hasPerThousand = metricFilter.options.some(option => option.value === 'perThousand');
        metricValue = hasPerThousand ? 'perThousand' : 'perHundredThousand';
      }

      const hasOption = metricFilter.options.some(option => option.value === metricValue);
      if (hasOption) {
        this.mapState.updateFilterValue(topic, 'metric', metricValue);
        this.normalizeDependentFilters(topic);
      }
    }
  }

  private normalizeDependentFilters(topic: TopicKey): void {
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    const currentFilter = this.mapState.mapState$().filters[topic] ?? {};

    for (const [filterKey, descriptor] of Object.entries(filters)) {
      if (!descriptor.optionFilter) {
        continue;
      }

      const effectiveOptions = getEffectiveOptions(topic, filterKey, currentFilter);
      const currentValue = currentFilter[filterKey];

      if (!effectiveOptions.some(option => option.value === currentValue)) {
        this.mapState.updateFilterValue(topic, filterKey, effectiveOptions[0].value);
        currentFilter[filterKey] = effectiveOptions[0].value;
      }
    }
  }

  private applyDefaultAgeGroupToRegionalTopics(): void {
    const regionalTopics = (Object.keys(TOPICS) as TopicKey[]).filter(topic => topic !== 'population');

    for (const topic of regionalTopics) {
      const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
      if (!filters['ageGroup']) continue;

      const hasAllOption = filters['ageGroup'].options.some(opt => opt.value === 'all');
      if (hasAllOption) {
        this.mapState.updateFilterValue(topic, 'ageGroup', 'all');
      }
    }
  }

  private applyDefaultYearToRegionalTopics(): void {
    const regionalTopics = (Object.keys(TOPICS) as TopicKey[]).filter(topic => topic !== 'population');

    for (const topic of regionalTopics) {
      const yearOptions = TOPICS[topic].filters.year.options;
      const defaultYear = yearOptions[yearOptions.length - 1]?.value;

      if (defaultYear !== undefined) {
        this.mapState.updateFilterValue(topic, 'year', defaultYear);
      }
    }
  }
}
