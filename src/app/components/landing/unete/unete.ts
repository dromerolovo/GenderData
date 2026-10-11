import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Reveal } from '../../../directives/reveal/reveal';

@Component({
  selector: 'app-unete',
  imports: [TranslocoPipe, Reveal],
  templateUrl: './unete.html',
  styleUrl: './unete.scss',
})
export class Unete {}
