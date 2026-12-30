import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['kitchen-pantry', 'gardening', 'renter-friendly', 'basement-protection']),
    draft: z.boolean().default(true),
    featured: z.boolean().default(false),
    publishDate: z.string(),
    updatedDate: z.string(),
    readTime: z.string().optional(),
    diagramType: z.enum(['under-sink', 'drawer', 'pantry', 'lazy-susan', 'grow-lights', 'railing-planters', 'indoor-herb-garden', 'plant-stands', 'none']).optional().default('none'),
    diagramHeading: z.string().optional(),
    quickAnswerHeading: z.string().optional(),
    productsHeading: z.string().optional(),
    emptyLabel: z.string().optional(),
    scrollHint: z.string().optional(),
    coverImage: z.string().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string().optional(),
    dataNotes: z.array(z.string()).optional(),
    quickAnswer: z.string().optional(),
    quickAnswerBullets: z.array(z.string()).optional(),
    quickAnswerFooter: z.string().optional(),
    specColumns: z
      .array(
        z.object({
          key: z.string(),
          label: z.string(),
          unit: z.enum(['dimension_in', 'weight_lb', 'text']).optional().default('text'),
          filterable: z.boolean().optional().default(false),
        })
      )
      .optional(),
    safetyLimits: z
      .array(
        z.object({
          label: z.string(),
          detail: z.string(),
          sourceUrl: z.string().url().optional(),
          sourceName: z.string().optional(),
        })
      )
      .optional(),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .default([]),
    relatedGuides: z.array(z.string()).default([]),
    // Legacy optional fields kept so draft markdown files remain intact without breaking builds
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    safetyNote: z.string().optional(),
    pinterestDescription: z.string().optional(),
    verdictSummary: z.string().optional(),
    topPicks: z.array(z.any()).optional(),
    comparisonTable: z.array(z.any()).optional(),
    measurementChecklist: z.array(z.string()).optional(),
    products: z.array(z.any()).optional(),
  }),
});

export const collections = { guides };
