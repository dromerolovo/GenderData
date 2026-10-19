import { Component, HostListener, OnInit, effect, inject, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';
import { ContextDataRegionalArea } from '../../components/context-data-regional/context-data-regional-area/context-data-regional-area';
import { INDICATOR_TOPIC_KEYS, topicHasFilter } from '../../core/ssot/topics';
import { FilterOptions } from '../../services/state/filter-options/filter-options';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-department-detail',
  imports: [MapComponent, FormsModule, NzRadioModule, NzSelectModule, ContextDataRegionalArea, TranslocoPipe],
  templateUrl: './department-detail.html',
  styleUrls: ['./department-detail.scss'],
})
export class DepartmentDetail implements OnInit {
  private mapState = inject(MapState);
  private filterOptions = inject(FilterOptions);

  selectedDepartment = '';
  departmentSelectOpen = false;
  selectedMetric: 'cases' | 'rate' = 'cases';
  isTransitioning = false;
  private filtersInitialized = false;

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

  constructor() {
    // The filters come from data.geojson, so they're adjusted once it's loaded.
    effect(() => {
      if (this.filtersInitialized || !this.mapState.isReady()) return;
      this.filtersInitialized = true;
      untracked(() => {
        this.applyDefaultAgeGroupToRegionalTopics();
        if (this.hasSelectedDepartment) {
          this.applyMetricToRegionalTopics(this.selectedMetric);
        }
      });
    });
  }

  ngOnInit(): void {
    const existing = this.mapState.getSelectedDepartment();
    this.selectedDepartment = existing ?? '';
    if (!existing) {
      this.mapState.setSelectedDepartment(null);
    }
  }

  onDepartmentChange(department: string): void {
    this.isTransitioning = true;
    this.selectedDepartment = department;
    this.closeDepartmentDropdown();
    this.mapState.setSelectedDepartment(department);
    if (!this.mapState.isReady()) return;
    this.applyDefaultYearToRegionalTopics();
    this.applyDefaultAgeGroupToRegionalTopics();
    this.applyMetricToRegionalTopics(this.selectedMetric);
  }

  closeDepartmentDropdown(): void {
    this.departmentSelectOpen = false;
  }

  onMetricChange(metric: 'cases' | 'rate'): void {
    this.selectedMetric = metric;
    if (!this.mapState.isReady()) return;
    this.applyMetricToRegionalTopics(metric);
  }

  private applyMetricToRegionalTopics(metric: 'cases' | 'rate'): void {
    for (const topic of INDICATOR_TOPIC_KEYS) {
      if (!topicHasFilter(topic, 'metric')) continue;

      const filter = this.mapState.getTopicFilter(topic);
      const options = this.filterOptions.getOptions(topic, 'metric', filter);
      const metricValue = metric === 'cases'
        ? 'incidences'
        : options.includes('perThousand') ? 'perThousand' : 'perHundredThousand';

      if (options.includes(metricValue)) {
        this.mapState.updateFilterValue(topic, 'metric', metricValue);
      }
    }
  }

  private applyDefaultAgeGroupToRegionalTopics(): void {
    for (const topic of INDICATOR_TOPIC_KEYS) {
      if (!topicHasFilter(topic, 'ageGroup')) continue;

      const filter = this.mapState.getTopicFilter(topic);
      if (this.filterOptions.getOptions(topic, 'ageGroup', filter).includes('all')) {
        this.mapState.updateFilterValue(topic, 'ageGroup', 'all');
      }
    }
  }

  private applyDefaultYearToRegionalTopics(): void {
    for (const topic of INDICATOR_TOPIC_KEYS) {
      this.mapState.updateFilterValue(topic, 'year', this.filterOptions.getLatestYear(topic));
    }
  }
}
