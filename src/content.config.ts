import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z
    .object({
      title: z.string().trim().min(1),
      description: z.string().trim().min(1),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      draft: z.boolean().default(true)
    })
    .refine((post) => !post.updated || post.updated >= post.published, {
      message: 'Updated date must not precede publication date',
      path: ['updated']
    })
})

export const collections = { blog }
