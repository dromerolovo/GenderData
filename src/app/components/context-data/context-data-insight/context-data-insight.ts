import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-context-data-insight',
  imports: [],
  templateUrl: './context-data-insight.html',
  styleUrls: ['./context-data-insight.scss'],
})
export class ContextDataInsight {
  @Input() dataHighlight!: Number;
  @Input() description!: String;
  @Input() values!: [Number, Number, Number, Number, Number];
  @Input() years!: [Number, Number, Number, Number, Number];
}
