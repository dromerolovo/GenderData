import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-vision',
  imports: [],
  templateUrl: './vision.html',
  styleUrl: './vision.scss',
})
export class Vision implements AfterViewInit {
  @ViewChild('section') sectionRef!: ElementRef<HTMLElement>;

  cards = [
    { num: '01', title: 'Agregar nuevos indicadores', desc: 'Incorporaremos más datos de contexto para entender cómo se intensifican las desigualdades en poblaciones históricamente subrepresentadas.', cls: 'c1' },
    { num: '02', title: 'Ampliación territorial', desc: 'Ampliaremos el análisis de data y el alcance de la plataforma a América Latina, revelando patrones continentales que antes no se veían.', cls: 'c2' },
    { num: '03', title: 'Difusión', desc: 'Pondremos al servicio de organizaciones, activistas, periodistas y tomadoras de decisión que impulsan cambios hacia la igualdad de género.', cls: 'c3' },
  ];

  ngAfterViewInit(): void {
    const el = this.sectionRef.nativeElement;

    gsap.fromTo(el.querySelectorAll('.line-clip-inner'),
      { y: 72, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true, scroller: 'nz-content' } }
    );

    gsap.fromTo(el.querySelectorAll('.v-card'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector('.vision-cards'), start: 'top 82%', once: true, scroller: 'nz-content' } }
    );
  }
}
