import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-years-slider',
  imports: [TranslocoPipe],
  templateUrl: './years-slider.html',
  styleUrl: './years-slider.scss',
})
export class YearsSlider {
  @Input() minYear = 2020;
  @Input() maxYear = 2024;
  @Input() set currentYear(value: number) {
    this.displayYear = value;
  }
  @Input() set playing(value: boolean) {
    this.isPlaying = value;
  }

  @Output() yearChange = new EventEmitter<number>();
  @Output() playChange = new EventEmitter<boolean>();

  isPlaying = false;
  displayYear = 2024;

  onYearInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.displayYear = value;
    this.yearChange.emit(value);
  }

  togglePlay(): void {
    const aboutToPlay = !this.isPlaying;
    if (aboutToPlay && this.displayYear === this.maxYear) {
      this.displayYear = this.minYear;
      this.yearChange.emit(this.minYear);
    }
    this.playChange.emit(aboutToPlay);
  }
}
