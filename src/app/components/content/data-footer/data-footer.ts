import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-footer',
  imports: [],
  templateUrl: './data-footer.html',
  styleUrl: './data-footer.scss',
})
export class DataFooter {
  @Input() text = '';
  @Input() linkText = '';
  @Input() linkHref = '';
}
