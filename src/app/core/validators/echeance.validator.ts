import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur personnalisé, à poser sur un groupe de formulaire qui contient
 * les champs « priorite » et « echeance ».
 * Règle : si la priorité est « critique », l'échéance est obligatoire.
 * Erreur retournée : { echeanceRequise: true }.
 */
export function echeanceRequiseSiCritique(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const priorite = group.get('priorite')?.value as string | undefined;
    const echeance = group.get('echeance')?.value as string | undefined;
    if (priorite === 'critique' && !echeance) {
      return { echeanceRequise: true };
    }
    return null;
  };
}
