import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';

@Component({
  selector: 'app-gender-inequality',
  imports: [Hero, TranslocoPipe],
  templateUrl: './gender-inequality.html',
  styleUrl: './gender-inequality.scss',
})
export class GenderInequality {}
