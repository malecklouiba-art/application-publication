import { slugify } from './slugify';

describe('slugify', () => {
  it('lowercases and dashes spaces', () => {
    expect(slugify('My Workspace')).toBe('my-workspace');
  });

  it('strips accents', () => {
    expect(slugify('Équipe Créative')).toBe('equipe-creative');
  });

  it('collapses non-alphanumeric runs', () => {
    expect(slugify('  Hello___World!! ')).toBe('hello-world');
  });
});
