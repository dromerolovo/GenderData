import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';
import { ContextDataRegionalArea } from '../../components/context-data-regional/context-data-regional-area/context-data-regional-area';
import { TOPICS, TopicKey } from '../../core/ssot/topics';
import { FilterDescriptor } from '../../types/FilterTypes';

@Component({
  selector: 'app-department-detail',
  imports: [MapComponent, FormsModule, NzRadioModule, ContextDataRegionalArea],
  templateUrl: './department-detail.html',
  styleUrls: ['./department-detail.scss'],
})
export class DepartmentDetail implements OnInit {
  private mapState = inject(MapState);

  selectedDepartment = '';
  selectedMetric: 'cases' | 'rate' = 'cases';

  readonly departments = [
    'Amazonas',
    'Áncash',
    'Apurímac',
    'Arequipa',
    'Ayacucho',
    'Cajamarca',
    'Callao',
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
  ];

  ngOnInit(): void {
    const existing = this.mapState.getSelectedDepartment();
    this.selectedDepartment = existing ?? 'Lima';
    this.mapState.setSelectedDepartment(this.selectedDepartment);
    this.applyMetricToRegionalTopics(this.selectedMetric);
  }

  onDepartmentChange(department: string): void {
    this.selectedDepartment = department;
    this.mapState.setSelectedDepartment(department);
  }

  onMetricChange(metric: 'cases' | 'rate'): void {
    this.selectedMetric = metric;
    this.applyMetricToRegionalTopics(metric);
  }

  private applyMetricToRegionalTopics(metric: 'cases' | 'rate'): void {
    const metricValue = metric === 'cases' ? 'incidences' : 'perHundredThousand';
    const regionalTopics = (Object.keys(TOPICS) as TopicKey[]).filter(topic => topic !== 'population');

    for (const topic of regionalTopics) {
      const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
      const metricFilter = filters['metric'];

      if (!metricFilter) {
        continue;
      }

      const hasOption = metricFilter.options.some(option => option.value === metricValue);
      if (hasOption) {
        this.mapState.updateFilterValue(topic, 'metric', metricValue);
      }
    }
  }
}
