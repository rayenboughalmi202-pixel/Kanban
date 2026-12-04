import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Priorite } from '../../core/models/tache.model';
import { PrioriteDirective } from './priorite.directive';

@Component({
  standalone: true,
  imports: [PrioriteDirective],
  template: `<span class="pastille" [appPriorite]="priorite">{{ priorite }}</span>`,
})
class HostComponent {
  priorite: Priorite = 'moyenne';
}

describe('PrioriteDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function creerAvec(priorite: Priorite): void {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    host.priorite = priorite;
    fixture.detectChanges();
  }

  it('ajoute la classe priorite-critique pour une tâche critique', () => {
    creerAvec('critique');
    const span = fixture.nativeElement.querySelector('span') as HTMLElement;
    expect(span.classList.contains('priorite-critique')).toBeTrue();
  });

  it('ajoute la classe priorite-basse pour une tâche basse', () => {
    creerAvec('basse');
    const span = fixture.nativeElement.querySelector('span') as HTMLElement;
    expect(span.classList.contains('priorite-basse')).toBeTrue();
  });
});
