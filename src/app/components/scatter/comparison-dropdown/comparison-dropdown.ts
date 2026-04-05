import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-comparison-dropdown',
  imports: [CommonModule, FormsModule, NzSelectModule],
  templateUrl: './comparison-dropdown.html',
  styleUrl: './comparison-dropdown.scss',
})
export class ComparisonDropdown {
  @Input() label!: string;
  @Input() options!: readonly { label: string; value: any }[];
  @Input() value: any = '';
  @Output() valueChange = new EventEmitter<any>();

  onValueChange(newValue: any) {
    this.valueChange.emit(newValue);
  }
}
