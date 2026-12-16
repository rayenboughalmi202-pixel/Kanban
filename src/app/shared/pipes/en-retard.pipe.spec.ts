import { EnRetardPipe } from './en-retard.pipe';
import { Tache } from '../../core/models/tache.model';

describe('EnRetardPipe', () => {
  const pipe = new EnRetardPipe();
  const aujourdHui = new Date(2026, 11, 16); // 16 décembre 2026

  function tache(partiel: Partial<Tache>): Tache {
    return {
      id: 1,
      projetId: 1,
      titre: 'Tâche de test',
      description: '',
      priorite: 'moyenne',
      statut: 'a-faire',
      ...partiel,
    };
  }

  it("retourne true si l'échéance est dépassée et la tâche n'est pas terminée", () => {
    expect(
      pipe.transform(tache({ echeance: '2026-12-15' }), aujourdHui),
    ).toBeTrue();
  });

  it("retourne false si l'échéance est aujourd'hui", () => {
    expect(
      pipe.transform(tache({ echeance: '2026-12-16' }), aujourdHui),
    ).toBeFalse();
  });

  it("retourne false si l'échéance est dans le futur", () => {
    expect(
      pipe.transform(tache({ echeance: '2026-12-20' }), aujourdHui),
    ).toBeFalse();
  });

  it('retourne false si la tâche est terminée, même en retard', () => {
    expect(
      pipe.transform(
        tache({ echeance: '2026-12-01', statut: 'termine' }),
        aujourdHui,
      ),
    ).toBeFalse();
  });

  it('retourne false sans échéance', () => {
    expect(pipe.transform(tache({}), aujourdHui)).toBeFalse();
  });

  it("retourne false si l'échéance est invalide", () => {
    expect(
      pipe.transform(tache({ echeance: 'pas-une-date' }), aujourdHui),
    ).toBeFalse();
  });
});
