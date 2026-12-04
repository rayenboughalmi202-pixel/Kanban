import { StatutPipe } from './statut.pipe';

describe('StatutPipe', () => {
  const pipe = new StatutPipe();

  it('transforme "a-faire" en "À faire"', () => {
    expect(pipe.transform('a-faire')).toBe('À faire');
  });

  it('transforme "en-cours" en "En cours"', () => {
    expect(pipe.transform('en-cours')).toBe('En cours');
  });

  it('transforme "termine" en "Terminée"', () => {
    expect(pipe.transform('termine')).toBe('Terminée');
  });
});
