import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-centered-block',
  imports: [],
  templateUrl: './centered-block.html',
  styleUrl: './centered-block.scss',
})
export class CenteredBlock {
  @Input() tag = '';
  @Input() heading = '';
  @Input() imageSrc = '';
  @Input() imageAlt = '';
  @Input() bodySize: 'default' | 'large' = 'default';
  @Input() spacing: 'default' | 'tight' = 'default';
  @Input() bodyWidth: 'default' | 'wide' = 'default';
}
