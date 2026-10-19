import { Component, ElementRef, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-age-group-dropdown',
  imports: [TranslocoPipe],
  templateUrl: './age-group-dropdown.html',
  styleUrl: './age-group-dropdown.scss',
})
export class AgeGroupDropdown {
  private host = inject(ElementRef<HTMLElement>);

  labelPrefix = input<string>('regionalInsight.ageGroup');
  options = input.required<readonly string[]>();
  value = input<string | null>(null);
  valueChange = output<string>();

  open = signal(false);

  selectedLabelKey = computed(() => {
    const current = this.value();
    const match = this.options().find(opt => opt === current) ?? this.options()[0];
    return match ? this.optionLabelKey(match) : '';
  });

  optionLabelKey(value: string): string {
    return `${this.labelPrefix()}.${value}`;
  }

  isSelected(value: string): boolean {
    return this.value() === value;
  }

  toggle(): void {
    this.open.update(open => !open);
  }

  select(value: string): void {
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
