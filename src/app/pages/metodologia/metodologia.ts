import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';

@Component({
  selector: 'app-metodologia',
  imports: [Hero, TranslocoPipe],
  templateUrl: './metodologia.html',
  styleUrl: './metodologia.scss',
})
export class Metodologia {
}
