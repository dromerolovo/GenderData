import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-years-slider',
  imports: [],
  templateUrl: './years-slider.html',
  styleUrl: './years-slider.scss',
})
export class YearsSlider {
  @Input() minYear = 2019;
  @Input() maxYear = 2024;
  @Input() currentYear = 2024;

  @Output() yearChange = new EventEmitter<number>();
  @Output() playChange = new EventEmitter<boolean>();

  isPlaying = false;

  onYearInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.currentYear = value;
    this.yearChange.emit(value);
  }

  togglePlay(): void {
    this.isPlaying = !this.isPlaying;
    this.playChange.emit(this.isPlaying);
  }

}
