import { Component, output, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';

export interface DepartmentSelection {
  name: string;
  selected: boolean;
}

@Component({
  selector: 'app-departments-filter',
  imports: [CommonModule],
  templateUrl: './departments-filter.html',
  styleUrl: './departments-filter.scss',
})
export class DepartmentsFilter {
  private scatterState = inject(ScatterState);
  selectionChange = output<DepartmentSelection[]>();
  collapsed = signal(false);

  constructor() {
    if (this.scatterState.departmentsSelected().length === 0) {
      this.scatterState.setDepartmentsSelected([...this.departmentNames]);
    }
  }

  departmentNames = [
    'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca',
    'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín',
    'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua',
    'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'
  ];

  allSelected = computed(() =>
    this.scatterState.departmentsSelected().length === this.departmentNames.length
  );

  departments = computed<DepartmentSelection[]>(() => {
    const selectedSet = new Set(this.scatterState.departmentsSelected());
      return this.departmentNames.map(name => ({
        name,
        selected: selectedSet.has(name)
        }));
  });

  

  onDepartmentHover(department: string) {
    this.scatterState.hoveredDepartment.set(department);
  }

  onDepartmentLeave() {
    this.scatterState.hoveredDepartment.set(null);
  }

  toggleCollapse() {
    this.collapsed.update(v => !v);
  }

  toggleDepartment(index: number) {
      const dept = this.departments()[index];
      const currentSelected = this.scatterState.departmentsSelected();

      if (dept.selected) {
        this.scatterState.setDepartmentsSelected(currentSelected.filter(d => d !== dept.name));
      } else {
        this.scatterState.setDepartmentsSelected([...currentSelected, dept.name]);
      }

      this.selectionChange.emit(this.departments());
  }

  selectAll(): void {
    this.scatterState.setDepartmentsSelected([...this.departmentNames]);
  }

  deselectAll(): void {
    this.scatterState.setDepartmentsSelected([]);
  }
}
