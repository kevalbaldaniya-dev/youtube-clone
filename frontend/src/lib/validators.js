import { z } from 'zod';

export const playlistCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
  description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
  isPrivate: z.boolean().default(true),
});
