import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Reveal } from '../../../directives/reveal/reveal';

@Component({
  selector: 'app-statement',
  imports: [TranslocoPipe, Reveal],
  templateUrl: './statement.html',
  styleUrl: './statement.scss',
})
export class Statement {}
