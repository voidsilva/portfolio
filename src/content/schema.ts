import type { StaticImageData } from 'next/image';
import { z } from 'zod';

const link = z.url({ protocol: /^https$/ });
const text = z.string().trim().min(1);

export const projectSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: text,
    kicker: text,
    summary: text,
    problem: text,
    solution: text,
    stack: z.array(text).min(1),
    repo: link.optional(),
    demo: z.object({ url: link, label: text }).optional(),
    image: z.object({ src: z.custom<StaticImageData>((v) => Boolean(v)), alt: text }),
    /** Aparece no site, mas sem link para o código nem para o sistema. */
    private: z.boolean().optional(),
  })
  .refine((p) => !p.private || (!p.repo && !p.demo), 'Projeto privado não pode ter link');

export const moreSchema = z.object({ name: text, note: text, url: link, live: link.optional() });

export type Project = z.infer<typeof projectSchema>;
export type MoreItem = z.infer<typeof moreSchema>;

export const contentSchema = z.object({
  projects: z
    .array(projectSchema)
    .min(1)
    .refine((list) => new Set(list.map((p) => p.id)).size === list.length, 'Dois projetos com o mesmo id'),
  more: z.array(moreSchema),
});
