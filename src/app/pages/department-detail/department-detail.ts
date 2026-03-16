import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';

@Component({
  selector: 'app-department-detail',
  imports: [MapComponent, FormsModule, NzRadioModule],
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

  readonly metricCards = [
    { title: 'Data', values: [12, 10, 18, 22, 35] },
    { title: 'Data', values: [9, 11, 20, 24, 38] },
    { title: 'Data', values: [7, 8, 14, 17, 29] },
    { title: 'Data', values: [6, 9, 13, 16, 27] },
  ];

  ngOnInit(): void {
    const existing = this.mapState.getSelectedDepartment();
    this.selectedDepartment = existing ?? 'Lima';
    this.mapState.setSelectedDepartment(this.selectedDepartment);
  }

  onDepartmentChange(department: string): void {
    this.selectedDepartment = department;
    this.mapState.setSelectedDepartment(department);
  }
}
