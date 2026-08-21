import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { StatCard } from '../../content/stat-card/stat-card';
import { DataFooter } from '../../content/data-footer/data-footer';

@Component({
  selector: 'app-desafio-global-section',
  imports: [SectionHeader, StatCard, DataFooter, TranslocoPipe],
  templateUrl: './desafio-global-section.html',
  styleUrl: './desafio-global-section.scss',
})
export class DesafioGlobalSection {
}
