import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-themes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './themes.html',
  styleUrl: './themes.scss'
})
export class ThemesComponent {
  selectedTheme = 'dark';
  primaryColor = '#ED4192';
  borderRadius = '3px';
  compactMode = 'default';

  themes = [
    { name: 'Default', value: 'default', preview: ['#f0f2f5', '#ffffff'] },
    { name: 'Dark', value: 'dark', preview: ['#141414', '#1f1f1f'] },
    { name: 'Document', value: 'document', preview: ['#e8f5e9', '#ffffff'] },
    { name: 'Blossom', value: 'blossom', preview: ['#fce4ec', '#ffffff'] },
    { name: 'V4 Theme', value: 'v4', preview: ['#e3f2fd', '#ffffff'] }
  ];

  colors = [
    '#1890ff',
    '#5b8ff9',
    '#722ed1',
    '#ED4192',
    '#f5222d',
    '#fa8c16',
    '#fadb14',
    '#13c2c2'
  ];

  selectTheme(theme: string) {
    this.selectedTheme = theme;
  }

  selectColor(color: string) {
    this.primaryColor = color;
  }
}
