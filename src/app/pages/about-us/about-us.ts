import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';
import { TextBlock } from '../../components/content/text-block/text-block';
import { CenteredBlock } from '../../components/content/centered-block/centered-block';

@Component({
  selector: 'app-about-us',
  imports: [Hero, TextBlock, CenteredBlock, TranslocoPipe],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {}
