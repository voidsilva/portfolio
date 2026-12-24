import { describe, expect, it } from 'vitest';
import { contentSchema } from '@/content/schema';
import { more, projects } from '@/content/site';

describe('conteúdo', () => {
  it('segue o formato esperado', () => {
    expect(contentSchema.safeParse({ projects, more }).error).toBeUndefined();
  });

  it('mantém Belaways e Ponto Facial como principais', () => {
    expect(projects.slice(0, 2).map((p) => p.id)).toEqual(['belaways', 'pontofacial']);
  });

  it('não deixa projeto privado ter link', () => {
    const [first] = projects;
    expect(projects.filter((p) => p.private).map((p) => p.id)).toEqual(['belaways', 'pontofacial']);
    expect(contentSchema.safeParse({ projects: [{ ...first, repo: 'https://exemplo.com' }], more }).success).toBe(false);
  });

  it('recusa ids repetidos, link sem https e texto vazio', () => {
    const [first] = projects;
    expect(contentSchema.safeParse({ projects: [first, first], more }).success).toBe(false);
    expect(contentSchema.safeParse({ projects: [{ ...first, repo: 'http://exemplo.com' }], more }).success).toBe(false);
    expect(contentSchema.safeParse({ projects: [{ ...first, name: ' ' }], more }).success).toBe(false);
  });
});
