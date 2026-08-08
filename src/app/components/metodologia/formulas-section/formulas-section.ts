import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../content/section-header/section-header';
import { StatCard } from '../../content/stat-card/stat-card';
import { SimpleItemsList, SimpleItemsListItem } from '../../content/simple-items-list/simple-items-list';

@Component({
  selector: 'app-formulas-section',
  imports: [SectionHeader, StatCard, SimpleItemsList, TranslocoPipe],
  templateUrl: './formulas-section.html',
  styleUrl: './formulas-section.scss',
})
export class FormulasSection {
  items: SimpleItemsListItem[] = [
    {
      index: '01',
      label: 'metodologia.formulas.items.item01.label',
      formula: 'metodologia.formulas.items.item01.formula',
      description: 'metodologia.formulas.items.item01.description',
    },
    {
      index: '02',
      label: 'metodologia.formulas.items.item02.label',
      formula: 'metodologia.formulas.items.item02.formula',
      description: 'metodologia.formulas.items.item02.description',
    },
    {
      index: '03',
      label: 'metodologia.formulas.items.item03.label',
      formula: 'metodologia.formulas.items.item03.formula',
      description: 'metodologia.formulas.items.item03.description',
    },
    {
      index: '04',
      label: 'metodologia.formulas.items.item04.label',
      formula: 'metodologia.formulas.items.item04.formula',
      formulaNote: {
        label: 'metodologia.formulas.items.item04.formulaNoteLabel',
        text: 'metodologia.formulas.items.item04.formulaNoteText',
      },
    },
    {
      index: '05',
      label: 'metodologia.formulas.items.item05.label',
      description: 'metodologia.formulas.items.item05.description',
    },
    {
      index: '06',
      label: 'metodologia.formulas.items.item06.label',
      description: 'metodologia.formulas.items.item06.description',
      highlights: [
        { label: 'metodologia.formulas.items.item06.highlight1Label', text: 'metodologia.formulas.items.item06.highlight1Text' },
        { label: 'metodologia.formulas.items.item06.highlight2Label', text: 'metodologia.formulas.items.item06.highlight2Text' },
        { label: 'metodologia.formulas.items.item06.highlight3Label', text: 'metodologia.formulas.items.item06.highlight3Text' },
      ],
    },
    {
      index: '07',
      label: 'metodologia.formulas.items.item07.label',
      blocks: [
        { type: 'paragraph', text: 'metodologia.formulas.items.item07.block1' },
        { type: 'paragraph', text: 'metodologia.formulas.items.item07.block2' },
        { type: 'paragraph', text: 'metodologia.formulas.items.item07.block3' },
        { type: 'formula', text: 'metodologia.formulas.items.item07.block4Formula' },
        { type: 'paragraph', text: 'metodologia.formulas.items.item07.block5' },
        { type: 'paragraph', text: 'metodologia.formulas.items.item07.block6' },
      ],
    },
  ];
}
