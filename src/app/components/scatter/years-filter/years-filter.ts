import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-years-filter',
  imports: [CommonModule],
  templateUrl: './years-filter.html',
  styleUrl: './years-filter.scss',
})
export class YearsFilter {
  availableYears = input<number[]>([2019, 2020, 2021, 2022, 2023, 2024]);
  selectionChange = output<number>();

  years = signal<number[]>([]);
  selectedYear = signal<number | null>(null);

  constructor() {
    effect(() => {
      const inputYears = this.availableYears();
      this.years.set(inputYears);
      if (inputYears.length > 0) {
        this.selectedYear.set(inputYears[0]);
      }
    });
  }

  selectYear(year: number) {
    this.selectedYear.set(year);
    this.selectionChange.emit(year);
  }
}
