import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';
import { TextBlock } from '../../components/content/text-block/text-block';

@Component({
  selector: 'app-about-us',
  imports: [Hero, TextBlock, TranslocoPipe],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {}
