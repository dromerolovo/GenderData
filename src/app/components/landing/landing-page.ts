import { Component, ViewEncapsulation } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../content/hero/hero';
import { Statement } from './statement/statement';
import { Fuentes } from './fuentes/fuentes';
import { Methodology } from './methodology/methodology';
import { ProductShot } from './product-shot/product-shot';
import { Vision } from './vision/vision';
import { Unete } from './unete/unete';
import { Newsletter } from './newsletter/newsletter';
import { Footer } from './footer/footer';

@Component({
  selector: 'app-landing-page',
  imports: [
    Hero, Statement, Fuentes, Methodology,
    ProductShot, Vision, Unete, Newsletter, Footer, TranslocoPipe,
  ],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss',
  encapsulation: ViewEncapsulation.None,
})
export class LandingPage {}
