import { Directive, ElementRef, Input, OnInit } from '@angular/core';
import { Priorite } from '../../core/models/tache.model';

/**
 * Directive appPriorite : colore la pastille de priorité d'une tâche.
 * Usage : <span class="pastille" [appPriorite]="tache.priorite">Haute</span>
 * Elle ajoute la classe priorite-<priorite> (ex : priorite-critique).
 * Les couleurs sont définies dans src/styles.css.
 */
@Directive({
  selector: '[appPriorite]',
  standalone: true,
})
export class PrioriteDirective implements OnInit {
  @Input() appPriorite: Priorite = 'moyenne';

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.el.nativeElement.classList.add(`priorite-${this.appPriorite}`);
  }
}
