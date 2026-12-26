import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required').max(40, 'SKU max 40 chars').toUpperCase(),
  name: z.string().trim().min(1, 'Product name is required').max(120, 'Name max 120 chars'),
  category: z.string().trim().min(1, 'Category is required').max(60, 'Category max 60 chars'),
  quantity: z.coerce.number().int('Quantity must be an integer').min(0, 'Quantity cannot be negative'),
  minStock: z.coerce.number().int('Min stock must be an integer').min(0, 'Min stock cannot be negative').default(5),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
  supplier: z.string().trim().max(100, 'Supplier max 100 chars').optional().default(''),
});

export const updateProductSchema = createProductSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const adjustStockSchema = z.object({
  type: z.enum(['IN', 'OUT'], { errorMap: () => ({ message: 'Type must be IN or OUT' }) }),
  quantity: z.coerce.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
  note: z.string().trim().max(200, 'Note max 200 chars').optional().default(''),
});
