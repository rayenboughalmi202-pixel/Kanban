import { FormBuilder } from '@angular/forms';
import { echeanceRequiseSiCritique } from './echeance.validator';

describe('echeanceRequiseSiCritique', () => {
  const fb = new FormBuilder();

  function creerFormulaire(priorite: string, echeance: string) {
    return fb.group(
      {
        priorite: [priorite],
        echeance: [echeance],
      },
      { validators: echeanceRequiseSiCritique() },
    );
  }

  it('retourne une erreur pour une tâche critique sans échéance', () => {
    const form = creerFormulaire('critique', '');
    expect(form.hasError('echeanceRequise')).toBeTrue();
  });

  it('ne retourne pas d’erreur pour une tâche critique avec échéance', () => {
    const form = creerFormulaire('critique', '2026-12-08');
    expect(form.errors).toBeNull();
  });

  it('ne retourne pas d’erreur pour une tâche haute sans échéance', () => {
    const form = creerFormulaire('haute', '');
    expect(form.errors).toBeNull();
  });
});
