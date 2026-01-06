import { Component } from '@angular/core';
import { MapComponent } from '../../../components/map/map';

@Component({
  selector: 'app-trafico-personas',
  standalone: true,
  imports: [MapComponent],
  templateUrl: './trafico-personas.html',
  styleUrl: './trafico-personas.scss'
})
export class TraficoPersonasComponent {
}
