import { Component, Output, EventEmitter, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

type GenderOption = 'hombre' | 'mujer';

@Component({
  selector: 'app-gender-switcher',
  imports: [TranslocoPipe],
  templateUrl: './gender-switcher.html',
  styleUrl: './gender-switcher.scss',
})
export class GenderSwitcher implements OnInit, OnChanges {
  @Output() genderChange = new EventEmitter<string>();
  @Input() modeOnlyWoman: boolean = false;
  @Input() selectedGender: GenderOption = 'mujer';

  private currentGender: GenderOption = 'mujer';

  ngOnInit(): void {
    if (!this.modeOnlyWoman) {
      this.currentGender = this.selectedGender === 'hombre' ? 'hombre' : 'mujer';
    }

    this.enforceOnlyWomanMode();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['modeOnlyWoman']) {
      this.enforceOnlyWomanMode();
    }

    if (changes['selectedGender'] && !this.modeOnlyWoman) {
      const nextGender = this.selectedGender === 'hombre' ? 'hombre' : 'mujer';
      this.currentGender = nextGender;
    }
  }

  selectGender(gender: GenderOption): void {
    if (this.modeOnlyWoman && gender === 'hombre') {
      return;
    }

    if (this.currentGender === gender) {
      return;
    }

    this.currentGender = gender;
    this.genderChange.emit(this.currentGender);
  }

  isSelected(gender: GenderOption): boolean {
    return this.currentGender === gender;
  }

  getGenderSvg(gender: GenderOption): string {
    if (gender === 'hombre') {
      return this.isSelected('hombre') ? '/svg/Hombre_Selected.svg' : '/svg/Hombre_Default.svg';
    }

    return this.isSelected('mujer') ? '/svg/Mujer_Selected.svg' : '/svg/Mujer_Default.svg';
  }

  private enforceOnlyWomanMode(): void {
    if (!this.modeOnlyWoman) {
      return;
    }

    if (this.currentGender !== 'mujer') {
      this.currentGender = 'mujer';
    }

    this.genderChange.emit(this.currentGender);
  }
}
