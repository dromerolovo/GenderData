import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FilterValue } from '../../../core/ssot/topics';

@Component({
  selector: 'app-comparison-dropdown',
  imports: [CommonModule, FormsModule, NzSelectModule],
  templateUrl: './comparison-dropdown.html',
  styleUrl: './comparison-dropdown.scss',
})
export class ComparisonDropdown {
  @Input() label!: string;
  @Input() options!: readonly { label: string; value: FilterValue }[];
  @Input() value: FilterValue = '';
  @Output() valueChange = new EventEmitter<FilterValue>();

  onValueChange(newValue: FilterValue) {
    this.valueChange.emit(newValue);
  }
}
