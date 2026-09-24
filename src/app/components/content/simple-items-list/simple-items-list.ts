import { Component, Input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

export interface SimpleItemsListEntry {
  badge: string;
  description: string;
}

export interface SimpleItemsListHighlight {
  label: string;
  text: string;
}

export interface SimpleItemsListLink {
  label: string;
  href: string;
}

export interface SimpleItemsListBlock {
  type: 'paragraph' | 'formula';
  text: string;
  label?: string;
}

export interface SimpleItemsListItem {
  index?: string;
  label: string;
  description?: string;
  formula?: string;
  formulaNote?: SimpleItemsListHighlight;
  entries?: SimpleItemsListEntry[];
  notes?: string[];
  paragraphs?: string[];
  highlights?: SimpleItemsListHighlight[];
  blocks?: SimpleItemsListBlock[];
  links?: SimpleItemsListLink[];
}

@Component({
  selector: 'app-simple-items-list',
  imports: [TranslocoPipe],
  templateUrl: './simple-items-list.html',
  styleUrl: './simple-items-list.scss',
})
export class SimpleItemsList {
  @Input() items: SimpleItemsListItem[] = [];
  @Input() bordered = true;
}
