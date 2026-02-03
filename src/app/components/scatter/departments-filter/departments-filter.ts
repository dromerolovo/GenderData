import { Component, output, signal, inject } from '@angular/core';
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

  departments = signal<DepartmentSelection[]>([
    'Lima', 'Cusco', 'Arequipa', 'La Libertad', 'Piura', 'Junín',
    'Lambayeque', 'Puno', 'Cajamarca', 'Loreto', 'Áncash', 'Huánuco',
    'San Martín', 'Ica', 'Ayacucho', 'Ucayali', 'Apurímac', 'Amazonas',
    'Tacna', 'Huancavelica', 'Pasco', 'Tumbes', 'Moquegua', 'Madre de Dios', 'Callao'
  ].map(name => ({ name, selected: false })));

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
    this.departments.update(depts => {
      const updated = [...depts];
      updated[index] = { ...updated[index], selected: !updated[index].selected };
      return updated;
    });
    this.emitSelection();
    this.scatterState.setDepartmentsSelected(this.departments().filter(d => d.selected).map(d => d.name));
  }

  private emitSelection() {
    this.selectionChange.emit(this.departments());
  }

}
