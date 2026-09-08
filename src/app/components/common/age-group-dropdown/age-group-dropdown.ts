import { Component, ElementRef, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Option } from '../../../types/FilterTypes';

@Component({
  selector: 'app-age-group-dropdown',
  imports: [TranslocoPipe],
  templateUrl: './age-group-dropdown.html',
  styleUrl: './age-group-dropdown.scss',
})
export class AgeGroupDropdown {
  private host = inject(ElementRef<HTMLElement>);

  labelPrefix = input<string>('regionalInsight.ageGroup');
  options = input.required<readonly Option<string | number>[]>();
  value = input<string | number | null | undefined>(null);
  valueChange = output<string | number>();

  open = signal(false);

  selectedLabelKey = computed(() => {
    const current = this.value();
    const match = this.options().find(opt => opt.value === current) ?? this.options()[0];
    return match ? this.optionLabelKey(match.value) : '';
  });

  optionLabelKey(value: string | number): string {
    return `${this.labelPrefix()}.${value}`;
  }

  isSelected(value: string | number): boolean {
    return this.value() === value;
  }

  toggle(): void {
    this.open.update(open => !open);
  }

  select(value: string | number): void {
    this.open.set(false);
    if (value !== this.value()) {
      this.valueChange.emit(value);
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open.set(false);
  }
}
