import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { isPagePath } from './lib/content';
const pages = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/pages' }),
  schema: z.object({
    path: z
      .string()
      .refine(
        isPagePath,
        'Rota inválida: use um caminho interno sem query ou fragmento.',
      ),
    title: z.string(),
    description: z.string(),
    language: z.enum(['pt-BR', 'en-US']).default('pt-BR'),
    translationOf: z.string().default(''),
    canonical: z.url(),
    image: z.string().default(''),
    socialImage: z.string().default(''),
    kind: z.enum(['article', 'landing', 'listing', 'legal']),
    category: z.string(),
    heading: z.string(),
    words: z.number(),
    schemas: z.array(z.unknown()).default([]),
    author: z.string().default('Equipe Avila Ops'),
    published: z.string().default(''),
    modified: z.string().default(''),
  }),
});
export const collections = { pages };
