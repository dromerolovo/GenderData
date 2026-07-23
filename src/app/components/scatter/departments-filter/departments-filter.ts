import { Component, output, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';
import { TranslocoPipe } from '@jsverse/transloco';

export interface DepartmentSelection {
  name: string;
  selected: boolean;
}

@Component({
  selector: 'app-departments-filter',
  imports: [CommonModule, TranslocoPipe],
  templateUrl: './departments-filter.html',
  styleUrl: './departments-filter.scss',
})
export class DepartmentsFilter {
  private scatterState = inject(ScatterState);
  selectionChange = output<DepartmentSelection[]>();
  collapsed = signal(false);

  departmentNames = [
    'Lima', 'Cusco', 'Arequipa', 'La Libertad', 'Piura', 'Junín',
    'Lambayeque', 'Puno', 'Cajamarca', 'Loreto', 'Áncash', 'Huánuco',
    'San Martín', 'Ica', 'Ayacucho', 'Ucayali', 'Apurímac', 'Amazonas',
    'Tacna', 'Huancavelica', 'Pasco', 'Tumbes', 'Moquegua', 'Madre de Dios',
    'Prov. Const. del Callao'
  ];

  getDisplayLabel(name: string): string {
    return name === 'Prov. Const. del Callao' ? 'Callao' : name;
  }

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

  private emitSelection() {
    this.selectionChange.emit(this.departments());
  }

}
