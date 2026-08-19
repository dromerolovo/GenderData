import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-gender-inequality',
  imports: [TranslocoPipe],
  templateUrl: './gender-inequality.html',
  styleUrl: './gender-inequality.scss',
})
export class GenderInequality {}
