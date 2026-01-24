import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MapComponent } from '../../components/map/map';
import { MapState, HumanTraffickingFilter, TeenagePregnancyFilter } from '../../services/state/map-state/map-state';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private mapState = inject(MapState);
  private routeSubscription?: Subscription;

  breadcrumb = '';
  pageTitle = '';

  ngOnInit(): void {
    this.routeSubscription = this.route.params.subscribe(params => {
      const topic = params['topic'];
      
      if (topic === 'trafico-personas') {
        this.breadcrumb = 'Mapa Peru / Trafico de Personas';
        this.pageTitle = 'Trafico de Personas';
        this.mapState.setActiveDataTopic('human-trafficking');
        if (!this.mapState.mapState$().humanTraffickingFilter) {
          this.mapState.setHumanTraffickingFilter({year: 2024, gender: 'female', metric: 'incidences', ageGroup: 'all' } );
        }
      } else if (topic === 'embarazo-adolescente') {
        this.breadcrumb = 'Mapa Peru / Embarazo adolescente';
        this.pageTitle = 'Embarazo adolescente';
        this.mapState.setActiveDataTopic('teenage-pregnancy');
        if (!this.mapState.mapState$().teenagePregnancyFilter) {
          this.mapState.setTeenagePregnancyFilter({ year: 2023, ageGroup: 'until15' });
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }
}