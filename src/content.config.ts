import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['kitchen', 'pantry', 'closet', 'entryway', 'gardening', 'renter-friendly', 'basement-protection']),
    featured: z.boolean().default(false),
    publishDate: z.string(),
    updatedDate: z.string(),
    readTime: z.string(),
    image: z.string(),
    imageAlt: z.string(),
    safetyNote: z.string().optional(),
    pinterestDescription: z.string(),
    verdictSummary: z.string(),
    topPicks: z.array(
      z.object({
        badge: z.string(),
        name: z.string(),
        bestFor: z.string(),
        amazonSearchUrl: z.string().url(),
      })
    ),
    comparisonTable: z.array(
      z.object({
        product: z.string(),
        bestFor: z.string(),
        dimensionsToCheck: z.string(),
        weakness: z.string(),
      })
    ),
    measurementChecklist: z.array(z.string()),
    products: z.array(
      z.object({
        id: z.string(),
        badge: z.string(),
        name: z.string(),
        whyChoose: z.string(),
        pros: z.array(z.string()),
        cons: z.array(z.string()),
        whoShouldSkip: z.string(),
        priceNote: z.string(),
        amazonSearchUrl: z.string().url(),
      })
    ),
    faqs: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
    relatedGuides: z.array(z.string()).default([]),
  }),
});

export const collections = { guides };
