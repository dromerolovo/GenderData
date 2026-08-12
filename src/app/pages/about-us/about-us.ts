import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';

@Component({
  selector: 'app-about-us',
  imports: [Hero, TranslocoPipe],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {}
