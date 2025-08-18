
'use server';
/**
 * @fileOverview Vector search tools for finding clients and products.
 */
import { ai } from '@/ai/genkit';
import { embed } from '@/helpers/vector';
import { db } from '@/lib/firebase/config';
import { z } from 'zod';

// tools/searchClients
const SearchClientsSchema = z.object({
  query: z.string().describe("Fuzzy client text, e.g., 'Ailutions Dubai'"),
  limit: z.number().optional().default(5),
});

export const searchClientsTool = ai.defineTool(
  {
    name: 'searchClients',
    description: 'Vector search clients by name/notes and return candidate IDs.',
    inputSchema: SearchClientsSchema,
    outputSchema: z.object({
      matches: z.array(
        z.object({
          clientId: z.string(),
          name: z.string(),
          score: z.number(),
        })
      ),
    }),
  },
  async ({ query, limit }) => {
    if (!db) throw new Error('Firestore not initialized');
    
    // In a real implementation, you would generate embeddings and use a vector query.
    // const qvec = await embed(query);
    // const snap = await db
    //   .collection("clients_search")
    //   .findNearest({ vectorField: "vector", queryVector: qvec, limit })
    //   .get();

    // Placeholder: Return an empty array as we don't have a vector DB set up.
    // The AI model will be informed that no matches were found.
    return { matches: [] };
  }
);

// tools/searchProducts
const SearchProductsSchema = z.object({
  query: z.string().describe('Fuzzy product text or SKU'),
  limit: z.number().optional().default(5),
});

export const searchProductsTool = ai.defineTool(
  {
    name: 'searchProducts',
    description: 'Vector search products by name/sku/desc, return product IDs/SKUs.',
    inputSchema: SearchProductsSchema,
    outputSchema: z.object({
      matches: z.array(
        z.object({
          productId: z.string(),
          sku: z.string().optional(),
          name: z.string(),
          score: z.number(),
        })
      ),
    }),
  },
  async ({ query, limit }) => {
    if (!db) throw new Error('Firestore not initialized');
    // In a real implementation, you would generate embeddings and use a vector query.
    // const qvec = await embed(query);
    // const snap = await db
    //   .collection("products_search")
    //   .findNearest({ vectorField: "vector", queryVector: qvec, limit })
    //   .get();
    
    // Placeholder: Return an empty array.
    return { matches: [] };
  }
);
