import { Component, Input } from '@angular/core';
import { CursorTooltip } from '../../../directives/cursor-tooltip/cursor-tooltip';

@Component({
  selector: 'app-centered-block',
  imports: [CursorTooltip],
  templateUrl: './centered-block.html',
  styleUrl: './centered-block.scss',
})
export class CenteredBlock {
  @Input() tag = '';
  @Input() heading = '';
  @Input() imageSrc = '';
  @Input() imageAlt = '';
  @Input() imageCredit = '';
  @Input() bodySize: 'default' | 'large' = 'default';
  @Input() spacing: 'default' | 'tight' = 'default';
  @Input() bodyWidth: 'default' | 'wide' = 'default';
}
